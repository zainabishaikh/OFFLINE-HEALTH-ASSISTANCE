import React, { useState, useRef, useEffect } from 'react';
import { Mic, Square, Trash2, Send, Play, AlertCircle } from 'lucide-react';

export default function AudioRecorderPanel({ onSendAudio, disabled = false }) {
  const [isRecording, setIsRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      clearInterval(timerRef.current);
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const startRecording = async () => {
    setError('');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError('Audio recording is not supported in this browser. Please use text messaging.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const preferredTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg', 'audio/mp4'];
      const mimeType = preferredTypes.find(t => MediaRecorder.isTypeSupported(t)) || '';
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType, audioBitsPerSecond: 32000 } : undefined);

      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setSeconds(0);
      timerRef.current = setInterval(() => setSeconds(s => s + 1), 1000);
    } catch (err) {
      setError(
        err.name === 'NotAllowedError'
          ? 'Microphone permission denied. Enable microphone access or use text messaging.'
          : `Could not start microphone: ${err.message}`
      );
    }
  };

  const stopRecording = () => {
    clearInterval(timerRef.current);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const discardRecording = () => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioBlob(null);
    setAudioUrl(null);
    setSeconds(0);
    setError('');
  };

  const handleSend = async () => {
    if (!audioBlob) return;
    setSending(true);
    setError('');
    try {
      const reader = new FileReader();
      const dataBase64 = await new Promise((resolve, reject) => {
        reader.onloadend = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(audioBlob);
      });
      await onSendAudio({
        blob: audioBlob,
        dataBase64,
        mimeType: (audioBlob.type || 'audio/webm').split(';')[0],
        fileSize: audioBlob.size,
        durationSec: seconds
      });
      discardRecording();
    } catch (err) {
      setError(err.message || 'Failed to attach audio message');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
          <Mic className="w-4 h-4 text-teal-600" />
          <span>Voice Note (Store-and-Forward Audio)</span>
        </div>
        <span className="text-[11px] text-slate-500">
          Text alternative always available below
        </span>
      </div>

      {error && (
        <div className="flex items-center gap-2 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!audioBlob ? (
        <div className="flex items-center gap-3">
          {!isRecording ? (
            <button
              type="button"
              disabled={disabled}
              onClick={startRecording}
              className="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50"
            >
              <Mic className="w-3.5 h-3.5" /> Record Audio
            </button>
          ) : (
            <button
              type="button"
              onClick={stopRecording}
              className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold flex items-center gap-1.5 animate-pulse"
            >
              <Square className="w-3.5 h-3.5" /> Stop ({seconds}s)
            </button>
          )}
          {isRecording && (
            <span className="text-xs text-rose-600 font-medium">Recording in progress...</span>
          )}
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <audio controls src={audioUrl} className="h-8 max-w-xs" />
          <span className="text-xs text-slate-500">{seconds}s</span>
          <button
            type="button"
            onClick={discardRecording}
            className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-rose-50 hover:text-rose-700 text-xs font-medium flex items-center gap-1"
          >
            <Trash2 className="w-3.5 h-3.5" /> Delete
          </button>
          <button
            type="button"
            disabled={sending}
            onClick={handleSend}
            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1 disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" /> {sending ? 'Attaching...' : 'Attach & Send'}
          </button>
        </div>
      )}
    </div>
  );
}
