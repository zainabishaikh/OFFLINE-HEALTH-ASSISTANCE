import React, { useState, useEffect, useRef } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { ChatService } from '../../services/chatService';
import { SpeechService } from '../../utils/speechService';
import { FormattedMessage } from '../../utils/markdownRenderer';
import {
  Bot,
  X,
  Send,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Copy,
  Check,
  Sparkles,
  AlertTriangle,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  RefreshCw,
  Globe
} from 'lucide-react';

export default function FloatingHealthMate() {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [language, setLanguage] = useState('en');
  const [inputQuery, setInputQuery] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState(null);
  const [copiedMsgId, setCopiedMsgId] = useState(null);
  const [currentModule, setCurrentModule] = useState('general');
  const [moduleContext, setModuleContext] = useState(null);
  const [conversationId, setConversationId] = useState(null);

  const [messages, setMessages] = useState([
    {
      id: 'welcome-floating',
      role: 'assistant',
      text: 'Namaste! I am HealthMate AI. Ask any healthcare question, review national clinical protocols, or get help with this page.',
      sources: ['National Health Mission (NHM)', 'MoHFW Guidelines'],
      emergency: false,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const messagesEndRef = useRef(null);
  const stopListeningRef = useRef(null);

  // Hide floating launcher on the full assistant page to prevent button overlap
  if (location.pathname === '/assistant') {
    return null;
  }

  // Detect active application route and module context
  useEffect(() => {
    const path = location.pathname.replace('/', '') || 'general';
    setCurrentModule(path);
    ChatService.getModuleContext(path).then(setModuleContext).catch(() => {});
  }, [location.pathname]);

  // Scroll to latest message
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSendMessage = async (textToSend = null) => {
    const text = (textToSend || inputQuery).trim();
    if (!text || isProcessing) return;

    setInputQuery('');
    const userMsg = {
      id: `user-${Date.now()}`,
      role: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setIsProcessing(true);

    try {
      const res = await ChatService.sendMessage({
        conversationId,
        message: text,
        language,
        contextModule: currentModule,
        mode: 'offline'
      });

      if (res && res.message) {
        if (res.conversationId && !conversationId) {
          setConversationId(res.conversationId);
        }
        setMessages(prev => [
          ...prev,
          {
            id: res.message.id,
            role: 'assistant',
            text: res.message.text,
            sources: (res.message.sourceReferences || []).map(s => s.title || s.authority),
            sourceReferences: res.message.sourceReferences || [],
            emergency: res.message.emergency,
            responseMode: res.message.responseMode,
            timestamp: res.message.timestamp || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
      }
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text: 'An error occurred while retrieving clinical information. Please consult your Primary Health Centre (PHC) Medical Officer.',
          sources: [],
          emergency: false,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsProcessing(false);
    }
  };

  const toggleListening = () => {
    if (isListening) {
      stopListeningRef.current?.();
      setIsListening(false);
    } else {
      setIsListening(true);
      stopListeningRef.current = SpeechService.startListening({
        language,
        onResult: (transcript) => {
          setInputQuery(transcript);
          setIsListening(false);
          handleSendMessage(transcript);
        },
        onError: (errMsg) => {
          console.warn('[FloatingHealthMate] Voice error:', errMsg);
          setIsListening(false);
        },
        onEnd: () => {
          setIsListening(false);
        }
      });
    }
  };

  const handleSpeak = (msgId, text) => {
    if (speakingMsgId === msgId) {
      SpeechService.stopSpeaking();
      setSpeakingMsgId(null);
    } else {
      SpeechService.stopSpeaking();
      setSpeakingMsgId(msgId);
      SpeechService.speak({
        text,
        language,
        onStart: () => setSpeakingMsgId(msgId),
        onEnd: () => setSpeakingMsgId(null),
        onError: () => setSpeakingMsgId(null)
      });
    }
  };

  const copyToClipboard = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedMsgId(id);
    setTimeout(() => setCopiedMsgId(null), 2000);
  };

  return (
    <>
      {/* 1. Floating Circular Launcher Pill */}
      {!isOpen && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2">
          <button
            onClick={() => setIsOpen(true)}
            className="group flex items-center gap-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-teal-700 via-teal-800 to-emerald-800 text-white shadow-2xl hover:shadow-teal-900/40 hover:scale-105 active:scale-95 transition-all duration-300 border border-teal-500/30"
            title="Open HealthMate AI Assistant"
          >
            <div className="relative">
              <Bot className="w-5 h-5 text-emerald-300 animate-pulse" />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-teal-900" />
            </div>
            <div className="text-left hidden sm:block">
              <p className="text-xs font-black tracking-wide leading-none">HealthMate AI</p>
              <p className="text-[10px] text-teal-200/90 font-medium">Offline Assistant</p>
            </div>
          </button>
        </div>
      )}

      {/* 2. Expandable Chatbot Window */}
      {isOpen && (
        <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 w-[94vw] sm:w-[410px] h-[580px] max-h-[88vh] bg-white rounded-3xl shadow-2xl border border-slate-200/90 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-6 duration-200">
          
          {/* Header */}
          <div className="bg-gradient-to-r from-teal-800 via-teal-900 to-slate-900 text-white p-4 flex items-center justify-between border-b border-teal-700/50">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-2xl bg-teal-600/30 border border-teal-400/40 flex items-center justify-center text-emerald-300">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold tracking-tight text-white">HealthMate AI</h3>
                  <span className="px-1.5 py-0.2 rounded text-[9px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                    Offline RAG
                  </span>
                </div>
                <p className="text-[11px] text-teal-200/80 truncate max-w-[200px]">
                  {moduleContext?.module || 'Community Clinical Guide'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {/* Language Selector */}
              <div className="flex items-center bg-teal-950/60 rounded-xl p-0.5 border border-teal-700/40 text-[10px] font-bold">
                <button
                  onClick={() => setLanguage('en')}
                  className={`px-1.5 py-0.5 rounded-lg transition-colors ${language === 'en' ? 'bg-teal-600 text-white' : 'text-teal-300 hover:text-white'}`}
                >
                  EN
                </button>
                <button
                  onClick={() => setLanguage('kn')}
                  className={`px-1.5 py-0.5 rounded-lg transition-colors ${language === 'kn' ? 'bg-teal-600 text-white' : 'text-teal-300 hover:text-white'}`}
                >
                  ಕನ್ನ
                </button>
                <button
                  onClick={() => setLanguage('hi')}
                  className={`px-1.5 py-0.5 rounded-lg transition-colors ${language === 'hi' ? 'bg-teal-600 text-white' : 'text-teal-300 hover:text-white'}`}
                >
                  हिंदी
                </button>
              </div>

              {/* Expand to Full Page */}
              <Link
                to="/assistant"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-xl hover:bg-white/10 text-teal-200 hover:text-white transition-colors"
                title="Open Full Page Assistant"
              >
                <ExternalLink className="w-4 h-4" />
              </Link>

              {/* Close Button */}
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-xl hover:bg-white/10 text-teal-200 hover:text-white transition-colors"
                title="Close Assistant"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Module Banner Notification */}
          {moduleContext && (
            <div className="px-3.5 py-2 bg-teal-50 border-b border-teal-100 flex items-center justify-between text-xs text-teal-900">
              <div className="flex items-center gap-1.5 truncate">
                <Sparkles className="w-3.5 h-3.5 text-teal-700 flex-shrink-0" />
                <span className="font-semibold truncate">Active: {moduleContext.module}</span>
              </div>
              <span className="text-[10px] text-teal-700 font-bold bg-teal-100/80 px-1.5 py-0.5 rounded">
                Auto-Context
              </span>
            </div>
          )}

          {/* Messages Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-50/60">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[90%] rounded-2xl p-3.5 text-xs shadow-xs ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-r from-teal-700 to-emerald-700 text-white rounded-br-xs'
                      : msg.emergency
                      ? 'bg-rose-50 border border-rose-200 text-rose-950 rounded-bl-xs'
                      : 'bg-white border border-slate-200/80 text-slate-800 rounded-bl-xs'
                  }`}
                >
                  {/* Emergency Triage Header */}
                  {msg.emergency && (
                    <div className="flex items-center gap-1.5 mb-2 pb-1.5 border-b border-rose-200 text-rose-700 font-bold text-[11px]">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>EMERGENCY CLINICAL ALERT</span>
                    </div>
                  )}

                  {/* Message Content */}
                  <div className="leading-relaxed space-y-1">
                    <FormattedMessage content={msg.text} />
                  </div>

                  {/* Sources Attribution */}
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-2.5 pt-2 border-t border-slate-100 space-y-1">
                      <span className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">
                        Approved Sources:
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {msg.sources.slice(0, 2).map((s, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-teal-50 text-teal-800 border border-teal-200/60"
                          >
                            <ShieldCheck className="w-2.5 h-2.5 text-teal-600" />
                            <span className="truncate max-w-[170px]">{s}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Message Actions (TTS, Copy, Timestamp) */}
                  <div className={`mt-2 flex items-center justify-between text-[10px] ${msg.role === 'user' ? 'text-teal-200' : 'text-slate-400'}`}>
                    <span>{msg.timestamp}</span>
                    {msg.role === 'assistant' && (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleSpeak(msg.id, msg.text)}
                          className="hover:text-teal-700 transition-colors p-0.5 rounded"
                          title={speakingMsgId === msg.id ? 'Stop audio' : 'Listen aloud'}
                        >
                          {speakingMsgId === msg.id ? <VolumeX className="w-3.5 h-3.5 text-teal-700 animate-pulse" /> : <Volume2 className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          onClick={() => copyToClipboard(msg.id, msg.text)}
                          className="hover:text-teal-700 transition-colors p-0.5 rounded"
                          title="Copy response"
                        >
                          {copiedMsgId === msg.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {isProcessing && (
              <div className="flex items-center gap-2 text-xs text-teal-800 bg-white p-3 rounded-2xl border border-teal-100 shadow-xs max-w-[70%]">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-teal-600" />
                <span className="font-semibold">Retrieving verified NHM guidelines...</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Questions for Active Module */}
          {moduleContext?.commonQueries && (
            <div className="p-2 bg-white border-t border-slate-100 overflow-x-auto flex items-center gap-1.5 no-scrollbar">
              <span className="text-[10px] font-bold text-slate-400 uppercase flex-shrink-0 pl-1">
                Suggested:
              </span>
              {moduleContext.commonQueries.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(q)}
                  className="px-2.5 py-1 rounded-xl bg-slate-100 hover:bg-teal-50 hover:text-teal-800 hover:border-teal-200 border border-slate-200/80 text-[11px] font-medium text-slate-700 whitespace-nowrap transition-all flex-shrink-0"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Input Bar */}
          <div className="p-3 bg-white border-t border-slate-200/80 flex items-center gap-2">
            <button
              onClick={toggleListening}
              className={`p-2 rounded-xl transition-all ${
                isListening
                  ? 'bg-rose-500 text-white animate-pulse shadow-md shadow-rose-500/20'
                  : 'bg-slate-100 text-slate-600 hover:bg-teal-50 hover:text-teal-700'
              }`}
              title={isListening ? 'Listening (tap to stop)...' : 'Voice input (Speech to text)'}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            <input
              type="text"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder={
                language === 'kn'
                  ? 'ಆರೋಗ್ಯ ಪ್ರಶ್ನೆಗಳನ್ನು ಇಲ್ಲಿ ಕೇಳಿ...'
                  : language === 'hi'
                  ? 'स्वास्थ्य संबंधी प्रश्न यहां पूछें...'
                  : 'Ask clinical or workflow question...'
              }
              className="flex-1 bg-slate-100/90 hover:bg-slate-100 focus:bg-white text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-teal-500 focus:outline-none transition-all"
            />

            <button
              onClick={() => handleSendMessage()}
              disabled={!inputQuery.trim() || isProcessing}
              className="p-2.5 rounded-xl bg-gradient-to-r from-teal-700 to-emerald-700 hover:from-teal-800 hover:to-emerald-800 text-white disabled:opacity-40 transition-all shadow-md shadow-teal-800/20"
              title="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
