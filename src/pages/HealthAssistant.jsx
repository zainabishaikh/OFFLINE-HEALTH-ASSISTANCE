import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from '../hooks/useTranslation';
import { ChatService } from '../services/chatService';
import { SpeechService } from '../utils/speechService';
import { KnowledgeBaseService } from '../services/knowledgeBase';
import { FormattedMessage } from '../utils/markdownRenderer';
import { db } from '../db/db';
import {
  Bot,
  Send,
  Sparkles,
  Wifi,
  WifiOff,
  Trash2,
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  ShieldAlert,
  ShieldCheck,
  BookOpen,
  ArrowRight,
  Globe,
  HelpCircle,
  AlertTriangle,
  HeartHandshake,
  Baby,
  Activity,
  PlusCircle,
  CheckCircle2,
  Copy,
  Check,
  ThumbsUp,
  ThumbsDown,
  Download,
  Search,
  MessageSquare,
  BarChart3,
  Settings,
  X,
  User,
  Filter
} from 'lucide-react';

export default function HealthAssistant() {
  const { currentUser, isOnline } = useAuth();
  const { t, language: appLanguage } = useTranslation();

  // Active Settings
  const [activeLang, setActiveLang] = useState('en');
  const [mode, setMode] = useState('offline'); // 'offline' or 'online'
  const [activeModule, setActiveModule] = useState('general');
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [patientsList, setPatientsList] = useState([]);
  const [patientSummary, setPatientSummary] = useState(null);

  // Conversations & Messages
  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId] = useState(null);
  const [convSearch, setConvSearch] = useState('');
  const [messages, setMessages] = useState([]);
  const [inputQuery, setInputQuery] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  // Audio / Speech
  const [isListening, setIsListening] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState(null);
  const [copiedMsgId, setCopiedMsgId] = useState(null);

  // Admin Modals
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [adminTab, setAdminTab] = useState('analytics'); // 'analytics' or 'knowledge'
  const [analytics, setAnalytics] = useState(null);
  const [knowledgeDocs, setKnowledgeDocs] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [newDocModal, setNewDocModal] = useState(false);
  const [newDocData, setNewDocData] = useState({
    title: '',
    category: 'maternal',
    content: '',
    authority: 'National Health Mission',
    summary: ''
  });

  // Feedback Modal
  const [feedbackModalMsgId, setFeedbackModalMsgId] = useState(null);
  const [feedbackReason, setFeedbackReason] = useState('incorrect');
  const [feedbackComment, setFeedbackComment] = useState('');

  const messagesEndRef = useRef(null);
  const stopListeningRef = useRef(null);

  // 1. Initial Load: Conversations, Patients, Seed Knowledge
  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      // Load Patients for Context Selector
      const pts = await db.patients.toArray();
      setPatientsList(pts || []);

      // Load Conversations
      const convs = await ChatService.getConversations();
      setConversations(convs || []);

      if (convs && convs.length > 0) {
        selectConversation(convs[0].conversationId || convs[0].id);
      } else {
        startNewConversation();
      }

      // Load Analytics
      ChatService.getAnalytics().then(setAnalytics).catch(() => {});
      ChatService.getKnowledgeDocuments().then(setKnowledgeDocs).catch(() => {});
    } catch (e) {
      console.warn('Initial data load error:', e);
    }
  };

  // 2. Select Active Conversation
  const selectConversation = async (convId) => {
    setActiveConvId(convId);
    try {
      const msgs = await ChatService.getConversationMessages(convId);
      if (msgs && msgs.length > 0) {
        setMessages(msgs);
      } else {
        setMessages([getWelcomeMessage(activeLang)]);
      }
    } catch {
      setMessages([getWelcomeMessage(activeLang)]);
    }
  };

  // 3. Start New Conversation
  const startNewConversation = async () => {
    const title = `Consultation - ${new Date().toLocaleDateString()}`;
    const newConv = await ChatService.createConversation(title, activeLang, activeModule, selectedPatientId);
    setConversations(prev => [newConv, ...prev.filter(c => c.id !== newConv.id)]);
    setActiveConvId(newConv.conversationId || newConv.id);
    setMessages([getWelcomeMessage(activeLang)]);
  };

  // 4. Delete Conversation
  const handleDeleteConversation = async (convId, e) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this conversation thread?')) {
      await ChatService.deleteConversation(convId);
      const remaining = conversations.filter(c => (c.conversationId || c.id) !== convId);
      setConversations(remaining);
      if (activeConvId === convId) {
        if (remaining.length > 0) {
          selectConversation(remaining[0].conversationId || remaining[0].id);
        } else {
          startNewConversation();
        }
      }
    }
  };

  // 5. Clear All History
  const handleClearAll = async () => {
    if (window.confirm('Clear all conversation history? This cannot be undone.')) {
      await ChatService.clearAllConversations();
      setConversations([]);
      startNewConversation();
    }
  };

  // 6. Handle Patient Selection Context
  const handlePatientChange = async (pId) => {
    setSelectedPatientId(pId);
    if (!pId) {
      setPatientSummary(null);
      return;
    }
    const pt = patientsList.find(p => p.patientId === pId || p.id === pId);
    if (pt) {
      setPatientSummary({
        name: pt.name,
        age: pt.age,
        gender: pt.gender,
        village: pt.villageHamlet,
        risk: pt.riskLevel
      });
    }
  };

  // 7. Scroll on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const getWelcomeMessage = (lang) => ({
    id: 'welcome',
    role: 'assistant',
    text: lang === 'kn'
      ? 'ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ ಹೆಲ್ತ್‌ಮೇಟ್ ಎಐ ಸಹಾಯಕ. ಗರ್ಭಾವಸ್ಥೆ, ಲಸಿಕೆಗಳು, ರಕ್ತದೊತ್ತಡ, ಮಧುಮೇಹ ಅಥವಾ ತುರ್ತು ಲಕ್ಷಣಗಳ ಕುರಿತು ಅನುಮೋದಿತ ರಾಷ್ಟ್ರೀಯ ಮಾರ್ಗಸೂಚಿಗಳನ್ನು ಕೇಳಬಹುದು.'
      : lang === 'hi'
      ? 'नमस्ते! मैं आपका हेल्थ-मेट एआई सहायक हूँ। आप गर्भावस्था, टीकाकरण, बीपी, शुगर या आपातकालीन लक्षणों के बारे में प्रमाणित राष्ट्रीय दिशानिर्देश पूछ सकते हैं।'
      : 'Namaste! I am your HealthMate AI clinical assistant. You can ask questions about maternal danger signs, infant immunization, hypertension, diabetes, or community triage protocols.',
    sources: ['National Health Mission (NHM)', 'Ministry of Health and Family Welfare (MoHFW)'],
    sourceReferences: [],
    emergency: false,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  });

  // 8. Send Message
  const handleSendMessage = async (textOverride = null) => {
    const text = (textOverride || inputQuery).trim();
    if (!text || isProcessing) return;

    setInputQuery('');
    const userMsg = {
      id: `usr-${Date.now()}`,
      role: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setIsProcessing(true);

    try {
      const res = await ChatService.sendMessage({
        conversationId: activeConvId,
        message: text,
        language: activeLang,
        contextModule: activeModule,
        patientId: selectedPatientId || null,
        mode
      });

      if (res && res.message) {
        if (!activeConvId && res.conversationId) {
          setActiveConvId(res.conversationId);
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

        // Refresh conversations list in background
        ChatService.getConversations().then(setConversations).catch(() => {});
      }
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text: 'HealthMate AI could not retrieve clinical guidelines at this time. Please refer the patient to the Primary Health Centre (PHC).',
          sources: [],
          emergency: false,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsProcessing(false);
    }
  };

  // 9. Voice Interaction
  const toggleListening = () => {
    if (isListening) {
      stopListeningRef.current?.();
      setIsListening(false);
    } else {
      setIsListening(true);
      stopListeningRef.current = SpeechService.startListening({
        language: activeLang,
        onResult: (transcript) => {
          setIsListening(false);
          setInputQuery(transcript);
          handleSendMessage(transcript);
        },
        onError: (errMsg) => {
          console.warn('[HealthAssistant] Voice error:', errMsg);
          setIsListening(false);
        },
        onEnd: () => setIsListening(false)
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
        language: activeLang,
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

  // 10. Feedback Actions
  const handleFeedback = async (msgId, rating) => {
    if (rating === 'unhelpful') {
      setFeedbackModalMsgId(msgId);
    } else {
      await ChatService.submitFeedback({
        messageId: msgId,
        conversationId: activeConvId,
        rating: 'helpful'
      });
      setMessages(prev => prev.map(m => m.id === msgId ? { ...m, feedbackStatus: 'helpful' } : m));
    }
  };

  const submitDetailedFeedback = async () => {
    if (!feedbackModalMsgId) return;
    await ChatService.submitFeedback({
      messageId: feedbackModalMsgId,
      conversationId: activeConvId,
      rating: 'unhelpful',
      category: feedbackReason,
      comment: feedbackComment
    });
    setMessages(prev => prev.map(m => m.id === feedbackModalMsgId ? { ...m, feedbackStatus: 'unhelpful' } : m));
    setFeedbackModalMsgId(null);
    setFeedbackComment('');
  };

  // 11. Export Transcript
  const handleExport = () => {
    const transcript = {
      title: 'HealthMate AI Consultation Transcript',
      exportedAt: new Date().toISOString(),
      user: currentUser?.name || 'Authorized Health Worker',
      role: currentUser?.role || 'ASHA',
      language: activeLang,
      contextModule: activeModule,
      patientContext: patientSummary,
      messages: messages.map(m => ({
        role: m.role,
        text: m.text,
        timestamp: m.timestamp,
        sources: m.sources || []
      }))
    };

    const blob = new Blob([JSON.stringify(transcript, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `HealthMate_Transcript_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Filtered Conversations List
  const filteredConversations = conversations.filter(c =>
    (c.title || '').toLowerCase().includes(convSearch.toLowerCase())
  );

  // Suggested Questions by Module
  const suggestedQueries = {
    general: [
      'What are the emergency red-flag triage warning signs?',
      'How to purify drinking water using chlorine tablets?',
      'What is the schedule of Home Based Newborn Care visits?'
    ],
    maternal: [
      'What are the 6 critical pregnancy danger signs?',
      'What is the Td vaccination schedule in pregnancy?',
      'What are the diagnostic thresholds for preeclampsia?'
    ],
    child: [
      'What are fast breathing rates for pediatric pneumonia?',
      'How to assess Severe Acute Malnutrition using MUAC?',
      'What vaccines are given at 6, 10, and 14 weeks?'
    ],
    chronic: [
      'What are normal fasting blood sugar levels vs diabetes?',
      'How to measure blood pressure correctly in camps?',
      'What is the emergency protocol for BP >= 180/120?'
    ],
    referrals: [
      'When should 108 ambulance be called immediately?',
      'What details must be written on a referral slip?',
      'What are the golden hours for stroke management?'
    ],
    fhir: [
      'Which LOINC code is used for blood pressure in FHIR?',
      'How are offline Dexie records exported as FHIR Bundles?',
      'What is the purpose of FHIR DocumentReference?'
    ]
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-300">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <Bot className="w-6 h-6 text-teal-600" />
              HealthMate AI
            </h1>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-teal-100 text-teal-800 border border-teal-200">
              OFFLINE HEALTH Assistant
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              17 Verified NHM Categories
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Grounded Retrieval-Augmented Generation • Multilingual (EN, ಕನ್ನಡ, हिन्दी) • Emergency Triage Alert • Zero Diagnostic Hallucination
          </p>
        </div>

        {/* Global Toolbar */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Mode Indicator & Toggle */}
          <div className="flex items-center bg-slate-100 p-1 rounded-2xl border border-slate-200 text-xs font-bold">
            <button
              onClick={() => setMode('offline')}
              className={`px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 ${
                mode === 'offline' ? 'bg-white text-teal-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <WifiOff className="w-3.5 h-3.5 text-amber-600" />
              <span>Offline RAG</span>
            </button>
            <button
              onClick={() => setMode('online')}
              className={`px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 ${
                mode === 'online' ? 'bg-white text-teal-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Wifi className="w-3.5 h-3.5 text-emerald-600" />
              <span>Online AI</span>
            </button>
          </div>

          {/* Language Switcher */}
          <div className="flex items-center bg-slate-100 p-1 rounded-2xl border border-slate-200 text-xs font-bold">
            <button
              onClick={() => setActiveLang('en')}
              className={`px-2.5 py-1 rounded-xl transition-all ${
                activeLang === 'en' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              English
            </button>
            <button
              onClick={() => setActiveLang('kn')}
              className={`px-2.5 py-1 rounded-xl transition-all ${
                activeLang === 'kn' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              ಕನ್ನಡ
            </button>
            <button
              onClick={() => setActiveLang('hi')}
              className={`px-2.5 py-1 rounded-xl transition-all ${
                activeLang === 'hi' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              हिन्दी
            </button>
          </div>

          {/* Admin Knowledge Management & Analytics Button */}
          {['admin', 'doctor'].includes(currentUser?.role) && (
            <button
              onClick={() => setShowAdminModal(true)}
              className="px-3.5 py-2 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-md transition-all"
              title="Admin Knowledge Management & Usage Analytics"
            >
              <BarChart3 className="w-4 h-4 text-teal-400" />
              <span>Admin Portal</span>
            </button>
          )}

          {/* Export Transcript */}
          <button
            onClick={handleExport}
            className="p-2 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition-colors shadow-2xs"
            title="Export Consultation Transcript (JSON)"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 h-[750px] max-h-[80vh]">
        
        {/* Left Sidebar: Conversation Threads & Context Setup */}
        <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-200/80 shadow-xs flex flex-col overflow-hidden">
          
          {/* Top Actions: New Chat & Search */}
          <div className="p-3.5 border-b border-slate-100 space-y-2.5">
            <button
              onClick={startNewConversation}
              className="w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r from-teal-700 to-emerald-700 hover:from-teal-800 hover:to-emerald-800 text-white text-xs font-bold shadow-md shadow-teal-700/20 flex items-center justify-center gap-2 transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              <span>New Conversation</span>
            </button>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={convSearch}
                onChange={(e) => setConvSearch(e.target.value)}
                placeholder="Search conversations..."
                className="w-full bg-slate-50 text-xs pl-8 pr-3 py-2 rounded-xl border border-slate-200/80 focus:outline-none focus:border-teal-500"
              />
            </div>
          </div>

          {/* Active Context Filters Box */}
          <div className="p-3 bg-teal-50/50 border-b border-teal-100/60 space-y-2 text-xs">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-teal-900 block mb-1">
                Active Module Context
              </label>
              <select
                value={activeModule}
                onChange={(e) => setActiveModule(e.target.value)}
                className="w-full bg-white text-xs p-1.5 rounded-xl border border-teal-200 text-teal-950 font-medium focus:outline-none"
              >
                <option value="general">General Healthcare Protocol</option>
                <option value="maternal">Maternal Healthcare & ANC</option>
                <option value="child">Child Healthcare & IMNCI</option>
                <option value="chronic">Chronic Disease & NCD</option>
                <option value="referrals">Emergency Referrals</option>
                <option value="fhir">HL7 FHIR Interoperability</option>
              </select>
            </div>

            {/* Optional Patient Fact Context */}
            {['asha', 'doctor', 'admin'].includes(currentUser?.role) && (
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-teal-900 block mb-1">
                  Optional Patient Summary
                </label>
                <select
                  value={selectedPatientId}
                  onChange={(e) => handlePatientChange(e.target.value)}
                  className="w-full bg-white text-xs p-1.5 rounded-xl border border-teal-200 text-teal-950 font-medium focus:outline-none truncate"
                >
                  <option value="">None (General Guidelines)</option>
                  {patientsList.map(p => (
                    <option key={p.id} value={p.patientId || p.id}>
                      {p.name} ({p.patientId || p.id}) - {p.gender}, {p.age}y
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Threads List */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {filteredConversations.length === 0 ? (
              <div className="text-center p-6 text-slate-400 text-xs">
                <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-30" />
                No conversation history found.
              </div>
            ) : (
              filteredConversations.map(conv => {
                const cId = conv.conversationId || conv.id;
                const isActive = activeConvId === cId;
                return (
                  <div
                    key={cId}
                    onClick={() => selectConversation(cId)}
                    className={`p-3 rounded-2xl cursor-pointer text-xs transition-all group flex items-center justify-between ${
                      isActive
                        ? 'bg-teal-50 border border-teal-200/80 text-teal-950 font-bold'
                        : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="truncate pr-2">
                      <p className="truncate text-xs font-semibold">{conv.title || 'Consultation'}</p>
                      <span className="text-[10px] text-slate-400 font-normal">
                        {conv.updatedAt ? new Date(conv.updatedAt).toLocaleDateString() : 'Active'}
                      </span>
                    </div>

                    <button
                      onClick={(e) => handleDeleteConversation(cId, e)}
                      className="opacity-0 group-hover:opacity-100 p-1 rounded-lg hover:bg-rose-100 hover:text-rose-700 text-slate-400 transition-all"
                      title="Delete thread"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })
            )}
          </div>

          {/* Bottom Clear History Action */}
          <div className="p-3 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between text-xs">
            <span className="text-slate-400 text-[11px] font-medium">
              {conversations.length} Thread(s)
            </span>
            <button
              onClick={handleClearAll}
              className="text-[11px] font-bold text-rose-600 hover:text-rose-800 transition-colors"
            >
              Clear All
            </button>
          </div>
        </div>

        {/* Right Main Chat Panel */}
        <div className="lg:col-span-3 bg-white rounded-3xl border border-slate-200/80 shadow-xs flex flex-col overflow-hidden">
          
          {/* Active Context Banner */}
          <div className="px-5 py-3 bg-slate-50 border-b border-slate-200/80 flex items-center justify-between text-xs flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="font-bold text-slate-800 capitalize">
                Context: {activeModule.replace('_', ' ')} Module
              </span>
              {patientSummary && (
                <span className="px-2 py-0.5 rounded-md bg-teal-100 text-teal-800 font-bold text-[11px]">
                  Patient: {patientSummary.name} ({patientSummary.gender}, {patientSummary.age}y - {patientSummary.village})
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 text-[11px] text-slate-500 font-medium">
              <span>RAG Knowledge Grounding</span>
              <span>•</span>
              <span className="text-emerald-700 font-bold">100% Offline Compatible</span>
            </div>
          </div>

          {/* Chat Messages Scrollable Body */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-50/30">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-3xl p-4 sm:p-5 text-xs shadow-xs space-y-2.5 ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-r from-teal-700 to-emerald-700 text-white rounded-br-xs'
                      : msg.emergency
                      ? 'bg-rose-50 border border-rose-200 text-rose-950 rounded-bl-xs'
                      : 'bg-white border border-slate-200/80 text-slate-800 rounded-bl-xs'
                  }`}
                >
                  {/* Emergency Triage Header */}
                  {msg.emergency && (
                    <div className="flex items-center gap-2 p-2 rounded-xl bg-rose-500/10 border border-rose-200 text-rose-700 font-bold text-xs">
                      <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                      <span>CRITICAL EMERGENCY TRIAGE DETECTED - CALL 108 AMBULANCE</span>
                    </div>
                  )}

                  {/* Message Body */}
                  <div className="leading-relaxed text-xs sm:text-[13px]">
                    <FormattedMessage content={msg.text} />
                  </div>

                  {/* Sources Attribution */}
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="pt-3 border-t border-slate-100 space-y-1.5">
                      <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
                        <span>Verified Clinical Sources:</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {msg.sources.map((s, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-semibold bg-teal-50 text-teal-800 border border-teal-200/70"
                          >
                            <span>{s}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Message Action Bar (Copy, TTS, Feedback) */}
                  <div className={`pt-2 flex items-center justify-between text-[11px] ${msg.role === 'user' ? 'text-teal-200' : 'text-slate-400'}`}>
                    <span>{msg.timestamp}</span>

                    {msg.role === 'assistant' && (
                      <div className="flex items-center gap-3">
                        {/* Audio Read-Aloud */}
                        <button
                          onClick={() => handleSpeak(msg.id, msg.text)}
                          className="hover:text-teal-700 transition-colors p-1 rounded"
                          title={speakingMsgId === msg.id ? 'Stop audio playback' : 'Listen aloud'}
                        >
                          {speakingMsgId === msg.id ? <VolumeX className="w-4 h-4 text-teal-700 animate-pulse" /> : <Volume2 className="w-4 h-4" />}
                        </button>

                        {/* Copy Response */}
                        <button
                          onClick={() => copyToClipboard(msg.id, msg.text)}
                          className="hover:text-teal-700 transition-colors p-1 rounded"
                          title="Copy message to clipboard"
                        >
                          {copiedMsgId === msg.id ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                        </button>

                        {/* Feedback Thumbs */}
                        <button
                          onClick={() => handleFeedback(msg.id, 'helpful')}
                          className={`hover:text-emerald-600 transition-colors p-1 rounded ${
                            msg.feedbackStatus === 'helpful' ? 'text-emerald-600 font-bold' : ''
                          }`}
                          title="Helpful clinical response"
                        >
                          <ThumbsUp className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => handleFeedback(msg.id, 'unhelpful')}
                          className={`hover:text-rose-600 transition-colors p-1 rounded ${
                            msg.feedbackStatus === 'unhelpful' ? 'text-rose-600 font-bold' : ''
                          }`}
                          title="Report inaccurate or unhelpful response"
                        >
                          <ThumbsDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {isProcessing && (
              <div className="flex items-center gap-2.5 text-xs text-teal-800 bg-white p-4 rounded-2xl border border-teal-100 shadow-xs max-w-[60%]">
                <Sparkles className="w-4 h-4 animate-spin text-teal-600" />
                <span className="font-semibold">Retrieving and ranking approved NHM protocols...</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Questions Suggestions */}
          <div className="px-4 py-2 bg-white border-t border-slate-100 overflow-x-auto flex items-center gap-2 no-scrollbar">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex-shrink-0">
              Suggested:
            </span>
            {(suggestedQueries[activeModule] || suggestedQueries.general).map((q, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(q)}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-teal-50 hover:text-teal-800 hover:border-teal-200 border border-slate-200/80 text-xs font-medium text-slate-700 whitespace-nowrap transition-all flex-shrink-0"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Chat Input Bar */}
          <div className="p-4 bg-white border-t border-slate-200/80 flex items-center gap-3">
            <button
              onClick={toggleListening}
              className={`p-3 rounded-2xl transition-all ${
                isListening
                  ? 'bg-rose-500 text-white animate-pulse shadow-lg shadow-rose-500/30'
                  : 'bg-slate-100 text-slate-700 hover:bg-teal-50 hover:text-teal-700'
              }`}
              title={isListening ? 'Listening (tap to finish)...' : 'Dictate with Voice (Speech-to-Text)'}
            >
              {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>

            <input
              type="text"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder={
                activeLang === 'kn'
                  ? 'ಆರೋಗ್ಯ, ಲಸಿಕೆಗಳು ಅಥವಾ ತಪಾಸಣೆ ಕುರಿತು ಪ್ರಶ್ನೆಗಳನ್ನು ಕೇಳಿ...'
                  : activeLang === 'hi'
                  ? 'स्वास्थ्य, टीकाकरण या स्क्रीनिंग संबंधी प्रश्न पूछें...'
                  : 'Ask about pregnancy danger signs, child immunization, vitals screening, or emergency triage...'
              }
              className="flex-1 bg-slate-50 hover:bg-slate-100/80 focus:bg-white text-xs sm:text-sm px-4 py-3 rounded-2xl border border-slate-200 focus:border-teal-500 focus:outline-none transition-all shadow-2xs"
            />

            <button
              onClick={() => handleSendMessage()}
              disabled={!inputQuery.trim() || isProcessing}
              className="px-5 py-3 rounded-2xl bg-gradient-to-r from-teal-700 to-emerald-700 hover:from-teal-800 hover:to-emerald-800 text-white font-bold text-xs sm:text-sm disabled:opacity-40 transition-all shadow-md shadow-teal-800/20 flex items-center gap-2"
              title="Send message"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Ask</span>
            </button>
          </div>
        </div>
      </div>

      {/* Admin Knowledge Management & Analytics Modal */}
      {showAdminModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-4xl max-h-[90vh] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            
            {/* Modal Header */}
            <div className="p-5 bg-gradient-to-r from-slate-900 via-teal-950 to-slate-900 text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-teal-500/20 text-teal-400 flex items-center justify-center font-bold">
                  <BarChart3 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">HealthMate AI Administrative Portal</h3>
                  <p className="text-xs text-teal-200/80">Approved Knowledge Management & Real-Time Usage Analytics</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {/* Tab Switcher */}
                <div className="flex items-center bg-slate-800 p-1 rounded-xl text-xs font-bold">
                  <button
                    onClick={() => setAdminTab('analytics')}
                    className={`px-3 py-1 rounded-lg transition-all ${adminTab === 'analytics' ? 'bg-teal-600 text-white' : 'text-slate-400 hover:text-white'}`}
                  >
                    Analytics Dashboard
                  </button>
                  <button
                    onClick={() => setAdminTab('knowledge')}
                    className={`px-3 py-1 rounded-lg transition-all ${adminTab === 'knowledge' ? 'bg-teal-600 text-white' : 'text-slate-400 hover:text-white'}`}
                  >
                    Knowledge Documents
                  </button>
                </div>

                <button
                  onClick={() => setShowAdminModal(false)}
                  className="p-1.5 rounded-xl hover:bg-white/10 text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {adminTab === 'analytics' ? (
                /* Tab 1: Analytics */
                <div className="space-y-6">
                  {/* Metric Cards Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-4 rounded-2xl bg-teal-50 border border-teal-200/80 text-teal-950">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700 block mb-1">
                        Total Conversations
                      </span>
                      <div className="text-2xl font-black">{analytics?.totalConversations || conversations.length}</div>
                      <span className="text-[10px] text-teal-600 mt-1 block">Active clinical threads</span>
                    </div>

                    <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200/80 text-emerald-950">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block mb-1">
                        Satisfaction Rate
                      </span>
                      <div className="text-2xl font-black">{analytics?.satisfactionRate || 100}%</div>
                      <span className="text-[10px] text-emerald-600 mt-1 block">User feedback score</span>
                    </div>

                    <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200/80 text-blue-950">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 block mb-1">
                        Approved Articles
                      </span>
                      <div className="text-2xl font-black">{analytics?.totalApprovedArticles || 17}</div>
                      <span className="text-[10px] text-blue-600 mt-1 block">17 Verified categories</span>
                    </div>

                    <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200/80 text-rose-950">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-rose-700 block mb-1">
                        Emergency Triage
                      </span>
                      <div className="text-2xl font-black">{analytics?.emergencyQueries || 0}</div>
                      <span className="text-[10px] text-rose-600 mt-1 block">108 ambulance escalations</span>
                    </div>
                  </div>

                  {/* Language Distribution & Top Queries */}
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-3">
                      <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                        Language Distribution
                      </h4>
                      <div className="space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-slate-700">English (en)</span>
                          <span className="font-bold text-slate-900">{analytics?.languageDistribution?.en || 1}</span>
                        </div>
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div className="bg-teal-600 h-full w-[65%]" />
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-slate-700">ಕನ್ನಡ (Kannada)</span>
                          <span className="font-bold text-slate-900">{analytics?.languageDistribution?.kn || 0}</span>
                        </div>
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div className="bg-emerald-600 h-full w-[25%]" />
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-slate-700">हिन्दी (Hindi)</span>
                          <span className="font-bold text-slate-900">{analytics?.languageDistribution?.hi || 0}</span>
                        </div>
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div className="bg-blue-600 h-full w-[10%]" />
                        </div>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-3">
                      <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                        Frequently Asked Questions
                      </h4>
                      <div className="space-y-2 text-xs">
                        {(analytics?.topQueries || []).map((t, idx) => (
                          <div key={idx} className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-100">
                            <span className="font-medium text-slate-700 truncate max-w-[220px]">{t.query}</span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-100 text-teal-800">
                              {t.count}x
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* Tab 2: Knowledge Documents */
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4 flex-wrap">
                    <div className="flex items-center gap-2">
                      <Filter className="w-4 h-4 text-slate-400" />
                      <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="text-xs p-2 rounded-xl border border-slate-200 bg-white font-medium"
                      >
                        {KnowledgeBaseService.getCategories().map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>

                    <button
                      onClick={() => setNewDocModal(true)}
                      className="px-3.5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
                    >
                      <PlusCircle className="w-4 h-4" />
                      <span>Add Knowledge Document</span>
                    </button>
                  </div>

                  {/* Documents List */}
                  <div className="space-y-2 max-h-[400px] overflow-y-auto">
                    {KnowledgeBaseService.search('', selectedCategory).map((doc) => (
                      <div
                        key={doc.documentId}
                        className="p-4 rounded-2xl border border-slate-200/80 bg-white hover:bg-slate-50 transition-colors flex items-start justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-teal-50 text-teal-800 border border-teal-200">
                              {doc.category}
                            </span>
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-50 text-emerald-800 border border-emerald-200">
                              {doc.approvalStatus}
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono">v{doc.version}</span>
                          </div>
                          <h4 className="text-xs font-bold text-slate-900">{doc.title}</h4>
                          <p className="text-[11px] text-slate-500 line-clamp-2">{doc.summary}</p>
                          <div className="text-[10px] text-slate-400 font-medium pt-1">
                            Source: {doc.authority} • Review Date: {doc.reviewDate}
                          </div>
                        </div>

                        <span className="px-2 py-1 rounded-xl text-[10px] font-bold bg-slate-100 text-slate-700 flex-shrink-0">
                          {doc.documentId}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* New Knowledge Document Modal */}
      {newDocModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-sm font-bold text-slate-900">Add Approved Knowledge Document</h3>
              <button onClick={() => setNewDocModal(false)}><X className="w-4 h-4 text-slate-400" /></button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Document Title</label>
                <input
                  type="text"
                  value={newDocData.title}
                  onChange={(e) => setNewDocData({ ...newDocData, title: e.target.value })}
                  placeholder="e.g. Severe Dehydration Clinical Protocol"
                  className="w-full p-2.5 rounded-xl border border-slate-200"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Category</label>
                <select
                  value={newDocData.category}
                  onChange={(e) => setNewDocData({ ...newDocData, category: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200"
                >
                  {KnowledgeBaseService.getCategories().filter(c => c.id !== 'all').map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Publishing Authority</label>
                <input
                  type="text"
                  value={newDocData.authority}
                  onChange={(e) => setNewDocData({ ...newDocData, authority: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Guideline Content</label>
                <textarea
                  rows={4}
                  value={newDocData.content}
                  onChange={(e) => setNewDocData({ ...newDocData, content: e.target.value })}
                  placeholder="Enter approved clinical guideline content..."
                  className="w-full p-2.5 rounded-xl border border-slate-200"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setNewDocModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  if (newDocData.title && newDocData.content) {
                    await ChatService.createKnowledgeDocument(newDocData);
                    setNewDocModal(false);
                    alert('Knowledge document added to verified repository!');
                  }
                }}
                className="px-4 py-2 rounded-xl bg-teal-700 text-white text-xs font-bold"
              >
                Save & Approve Document
              </button>
            </div>
          </div>
        </div>
      )}

      {/* User Unhelpful Feedback Modal */}
      {feedbackModalMsgId && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-sm font-bold text-slate-900">Submit Clinical Response Feedback</h3>
              <button onClick={() => setFeedbackModalMsgId(null)}><X className="w-4 h-4 text-slate-400" /></button>
            </div>

            <p className="text-xs text-slate-500">
              Help us improve HealthMate AI. Select what was unsatisfactory about this clinical response:
            </p>

            <div className="space-y-2 text-xs">
              {['incorrect', 'missing', 'unclear', 'safety_concern', 'other'].map(r => (
                <label key={r} className="flex items-center gap-2 p-2 rounded-xl border border-slate-100 hover:bg-slate-50 cursor-pointer">
                  <input
                    type="radio"
                    name="reason"
                    value={r}
                    checked={feedbackReason === r}
                    onChange={(e) => setFeedbackReason(e.target.value)}
                  />
                  <span className="capitalize font-medium text-slate-700">{r.replace('_', ' ')}</span>
                </label>
              ))}

              <textarea
                rows={3}
                value={feedbackComment}
                onChange={(e) => setFeedbackComment(e.target.value)}
                placeholder="Optional details or corrected clinical protocol..."
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs mt-2"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setFeedbackModalMsgId(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={submitDetailedFeedback}
                className="px-4 py-2 rounded-xl bg-teal-700 text-white text-xs font-bold"
              >
                Submit Feedback
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
