import React, { useState, useRef, useEffect } from 'react';
import { apiClient } from '../../services/apiClient';
import { Video, VideoOff, Mic, MicOff, PhoneOff, PhoneCall, WifiOff, AlertTriangle } from 'lucide-react';

export default function VideoConsultationPanel({ consultationId, isOnline, user }) {
  const [session, setSession] = useState(null);
  const [status, setStatus] = useState('idle'); // idle, connecting, ringing, active, ended, error
  const [error, setError] = useState('');
  const [camEnabled, setCamEnabled] = useState(true);
  const [micEnabled, setMicEnabled] = useState(true);
  const [durationSec, setDurationSec] = useState(0);

  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const pcRef = useRef(null);
  const localStreamRef = useRef(null);
  const pollRef = useRef(null);
  const timerRef = useRef(null);
  const lastSignalTimeRef = useRef(0);

  useEffect(() => {
    if (isOnline && consultationId) {
      apiClient.request(`/telemedicine/video/consultation/${consultationId}/active`).then(res => {
        if (res.ok && res.data?.session) {
          setSession(res.data.session);
          setStatus(res.data.session.status === 'ringing' ? 'incoming' : res.data.session.status);
        }
      }).catch(() => {});
    }
    return () => cleanupCall();
  }, [consultationId, isOnline]);

  const cleanupCall = () => {
    clearInterval(pollRef.current);
    clearInterval(timerRef.current);
    if (pcRef.current) {
      pcRef.current.close();
      pcRef.current = null;
    }
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(t => t.stop());
      localStreamRef.current = null;
    }
  };

  const setupPeerConnection = async (sessionId, iceServers) => {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    localStreamRef.current = stream;
    if (localVideoRef.current) localVideoRef.current.srcObject = stream;

    const pc = new RTCPeerConnection({ iceServers: iceServers || [{ urls: 'stun:stun.l.google.com:19302' }] });
    pcRef.current = pc;

    stream.getTracks().forEach(track => pc.addTrack(track, stream));

    pc.ontrack = (event) => {
      if (remoteVideoRef.current && event.streams[0]) {
        remoteVideoRef.current.srcObject = event.streams[0];
      }
    };

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        apiClient.request(`/telemedicine/video/session/${sessionId}/signal`, {
          method: 'POST',
          body: JSON.stringify({ type: 'ice-candidate', payload: event.candidate })
        }).catch(() => {});
      }
    };

    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'connected') {
        setStatus('active');
        if (!timerRef.current) {
          timerRef.current = setInterval(() => setDurationSec(s => s + 1), 1000);
        }
      } else if (['failed', 'disconnected'].includes(pc.connectionState)) {
        setError('WebRTC peer connection interrupted. Store-and-forward consultation remains available.');
      }
    };

    // Poll signaling channel
    pollRef.current = setInterval(async () => {
      const sinceIso = lastSignalTimeRef.current ? new Date(lastSignalTimeRef.current).toISOString() : '';
      const res = await apiClient.request(
        `/telemedicine/video/session/${sessionId}/signals${sinceIso ? `?since=${encodeURIComponent(sinceIso)}` : ''}`
      );
      if (res.ok && Array.isArray(res.data?.events)) {
        for (const ev of res.data.events) {
          lastSignalTimeRef.current = Math.max(lastSignalTimeRef.current, new Date(ev.timestamp).getTime());
          if (ev.type === 'offer' && pc.signalingState === 'stable') {
            await pc.setRemoteDescription(new RTCSessionDescription(ev.payload));
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);
            await apiClient.request(`/telemedicine/video/session/${sessionId}/signal`, {
              method: 'POST',
              body: JSON.stringify({ type: 'answer', payload: answer })
            });
            setStatus('active');
          } else if (ev.type === 'answer' && pc.signalingState === 'have-local-offer') {
            await pc.setRemoteDescription(new RTCSessionDescription(ev.payload));
            setStatus('active');
          } else if (ev.type === 'ice-candidate' && ev.payload) {
            await pc.addIceCandidate(new RTCIceCandidate(ev.payload)).catch(() => {});
          } else if (ev.type === 'session-state' && ['ended', 'rejected'].includes(ev.status)) {
            cleanupCall();
            setStatus('ended');
          }
        }
      }
    }, 1500);

    return pc;
  };

  const startCall = async () => {
    setError('');
    setStatus('connecting');
    try {
      const res = await apiClient.request('/telemedicine/video/session', {
        method: 'POST',
        body: JSON.stringify({ consultationId })
      });
      if (!res.ok || !res.data?.session) {
        throw new Error(res.data?.error || 'Failed to initiate video session.');
      }
      const { session: created, iceServers } = res.data;
      setSession(created);
      const pc = await setupPeerConnection(created.id, iceServers);
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      await apiClient.request(`/telemedicine/video/session/${created.id}/signal`, {
        method: 'POST',
        body: JSON.stringify({ type: 'offer', payload: offer })
      });
      setStatus('ringing');
    } catch (err) {
      cleanupCall();
      setStatus('error');
      setError(err.message || 'Camera/microphone unavailable or server unreachable.');
    }
  };

  const acceptCall = async () => {
    if (!session) return;
    setError('');
    setStatus('connecting');
    try {
      const res = await apiClient.request(`/telemedicine/video/session/${session.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'active' })
      });
      const iceServers = res.data?.iceServers;
      await setupPeerConnection(session.id, iceServers);
      setStatus('active');
      timerRef.current = setInterval(() => setDurationSec(s => s + 1), 1000);
    } catch (err) {
      cleanupCall();
      setStatus('error');
      setError(err.message || 'Could not accept video call.');
    }
  };

  const endCall = async () => {
    if (session) {
      await apiClient.request(`/telemedicine/video/session/${session.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'ended', endReason: 'user_hangup' })
      }).catch(() => {});
    }
    cleanupCall();
    setStatus('ended');
  };

  const toggleCam = () => {
    if (!localStreamRef.current) return;
    localStreamRef.current.getVideoTracks().forEach(t => (t.enabled = !camEnabled));
    setCamEnabled(!camEnabled);
  };

  const toggleMic = () => {
    if (!localStreamRef.current) return;
    localStreamRef.current.getAudioTracks().forEach(t => (t.enabled = !micEnabled));
    setMicEnabled(!micEnabled);
  };

  if (!isOnline) {
    return (
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-center space-y-2">
        <WifiOff className="w-8 h-8 text-amber-600 mx-auto" />
        <h4 className="text-sm font-bold text-amber-900">Live Video Consultation Unavailable Offline</h4>
        <p className="text-xs text-amber-800 max-w-md mx-auto">
          Internet connectivity is required for live WebRTC video calls. Store-and-forward text, audio notes, and medical document sharing remain fully operational offline.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-xl p-3">
        <div>
          <h4 className="text-sm font-semibold text-slate-900">Optional Live WebRTC Video Consultation</h4>
          <p className="text-xs text-slate-500">
            Status: <span className="font-semibold capitalize text-teal-700">{status}</span>
            {status === 'active' && ` • Duration: ${Math.floor(durationSec / 60)}m ${durationSec % 60}s`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {status === 'idle' || status === 'ended' || status === 'error' ? (
            <button
              type="button"
              onClick={startCall}
              className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <PhoneCall className="w-4 h-4" /> Start Video Call
            </button>
          ) : status === 'incoming' ? (
            <button
              type="button"
              onClick={acceptCall}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <PhoneCall className="w-4 h-4" /> Accept Incoming Call
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={toggleCam}
                className={`p-2 rounded-xl border text-xs ${camEnabled ? 'bg-white border-slate-300 text-slate-700' : 'bg-rose-100 border-rose-300 text-rose-700'}`}
                title="Toggle Camera"
              >
                {camEnabled ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={toggleMic}
                className={`p-2 rounded-xl border text-xs ${micEnabled ? 'bg-white border-slate-300 text-slate-700' : 'bg-rose-100 border-rose-300 text-rose-700'}`}
                title="Toggle Microphone"
              >
                {micEnabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={endCall}
                className="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold flex items-center gap-1"
              >
                <PhoneOff className="w-4 h-4" /> End Call
              </button>
            </>
          )}
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-slate-900 rounded-2xl overflow-hidden aspect-video relative flex items-center justify-center">
          <video ref={localVideoRef} autoPlay muted playsInline className="w-full h-full object-cover" />
          <span className="absolute bottom-2 left-2 text-[11px] bg-black/60 text-white px-2 py-0.5 rounded">
            Local ({user?.name})
          </span>
        </div>
        <div className="bg-slate-900 rounded-2xl overflow-hidden aspect-video relative flex items-center justify-center">
          <video ref={remoteVideoRef} autoPlay playsInline className="w-full h-full object-cover" />
          <span className="absolute bottom-2 left-2 text-[11px] bg-black/60 text-white px-2 py-0.5 rounded">
            Remote Participant
          </span>
        </div>
      </div>
    </div>
  );
}
