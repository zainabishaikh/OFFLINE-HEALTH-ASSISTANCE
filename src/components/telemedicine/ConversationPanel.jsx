import React, { useState } from 'react';
import { TelemedicineService } from '../../services/telemedicineService';
import AudioRecorderPanel from './AudioRecorderPanel';
import { Send, Clock, Check, CheckCheck, Lock, Volume2 } from 'lucide-react';

export default function ConversationPanel({
  consultationId,
  patientId,
  messages = [],
  attachments = [],
  user,
  onMessageSent
}) {
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [audioUrls, setAudioUrls] = useState({});

  const handleSendText = async (e) => {
    e.preventDefault();
    if (!text.trim() || sending) return;
    setSending(true);
    setError('');
    try {
      await TelemedicineService.sendMessage(
        consultationId,
        { content: text.trim(), messageType: 'text' },
        user
      );
      setText('');
      onMessageSent?.();
    } catch (err) {
      setError(err.message || 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const handleSendAudio = async ({ dataBase64, mimeType, fileSize, durationSec }) => {
    const att = await TelemedicineService.saveAttachment(
      consultationId,
      patientId,
      {
        fileName: `voice-note-${Date.now()}.${mimeType.split('/')[1] || 'webm'}`,
        mimeType,
        dataBase64,
        fileSize,
        category: 'audio_note'
      },
      user
    );
    await TelemedicineService.sendMessage(
      consultationId,
      {
        content: `Voice message (${durationSec}s)`,
        messageType: 'audio',
        attachmentReferences: [att.id],
        audioDurationSec: durationSec
      },
      user
    );
    onMessageSent?.();
  };

  const loadAudio = async (attId) => {
    const att = attachments.find(a => a.id === attId || a.attachmentId === attId);
    if (!att) return;
    const url = await TelemedicineService.getSecureAttachmentBlobUrl(att, user);
    setAudioUrls(prev => ({ ...prev, [attId]: url }));
  };

  return (
    <div className="flex flex-col space-y-4">
      <div className="flex items-center justify-between text-xs text-slate-500 bg-slate-50 px-3 py-2 rounded-lg border border-slate-200">
        <span className="flex items-center gap-1.5">
          <Lock className="w-3.5 h-3.5 text-teal-600" />
          Messages are immutable audit records once sent.
        </span>
        <span>{messages.length} message(s)</span>
      </div>

      {/* Timeline */}
      <div className="space-y-3 max-h-[420px] overflow-y-auto p-3 bg-slate-50/70 rounded-xl border border-slate-200">
        {messages.length === 0 ? (
          <div className="text-center py-8 text-sm text-slate-500">
            No messages yet. Start the consultation conversation below.
          </div>
        ) : (
          messages.map((m) => {
            const isMine = m.senderId === user?.id;
            const attId = m.attachmentReferences?.[0];
            return (
              <div key={m.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                    isMine
                      ? 'bg-teal-700 text-white rounded-br-sm'
                      : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm'
                  }`}
                >
                  <div className={`text-[11px] font-semibold mb-1 ${isMine ? 'text-teal-100' : 'text-teal-700'}`}>
                    {m.senderName} ({m.senderRole?.toUpperCase()})
                  </div>
                  <p className="whitespace-pre-wrap">{m.content}</p>

                  {m.messageType === 'audio' && attId && (
                    <div className="mt-2">
                      {audioUrls[attId] ? (
                        <audio controls src={audioUrls[attId]} className="h-8 max-w-[240px]" />
                      ) : (
                        <button
                          type="button"
                          onClick={() => loadAudio(attId)}
                          className={`text-xs px-2.5 py-1 rounded-lg flex items-center gap-1.5 font-medium ${
                            isMine ? 'bg-white/20 text-white hover:bg-white/30' : 'bg-teal-50 text-teal-700 hover:bg-teal-100'
                          }`}
                        >
                          <Volume2 className="w-3.5 h-3.5" /> Play Voice Note
                        </button>
                      )}
                    </div>
                  )}

                  <div className={`mt-1.5 flex items-center justify-end gap-1 text-[10px] ${isMine ? 'text-teal-100' : 'text-slate-400'}`}>
                    <span>{m.sentAt ? new Date(m.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}</span>
                    {m.deliveryStatus === 'pending_offline' ? (
                      <span className="inline-flex items-center gap-0.5 text-amber-300">
                        <Clock className="w-3 h-3" /> Queued
                      </span>
                    ) : m.deliveryStatus === 'read' ? (
                      <CheckCheck className="w-3 h-3" />
                    ) : (
                      <Check className="w-3 h-3" />
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Audio Recorder */}
      <AudioRecorderPanel onSendAudio={handleSendAudio} />

      {error && <p className="text-xs text-rose-600">{error}</p>}

      {/* Text Input */}
      <form onSubmit={handleSendText} className="flex gap-2">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type clinical update or question (works offline)..."
          className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
        />
        <button
          type="submit"
          disabled={sending || !text.trim()}
          className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold flex items-center gap-1.5 disabled:opacity-50"
        >
          <Send className="w-4 h-4" />
          <span>{sending ? 'Sending...' : 'Send'}</span>
        </button>
      </form>
    </div>
  );
}
