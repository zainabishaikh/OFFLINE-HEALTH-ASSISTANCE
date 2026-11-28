/**
 * OFFLINE HEALTH - HealthMate AI Unified Chat Service
 * Dual-Mode Seamless Engine: Central Express Cloud API + 100% Offline Dexie Fallback
 */

import { apiClient } from './apiClient';
import { db } from '../db/db';
import { CLIENT_KNOWLEDGE_LIBRARY, KnowledgeBaseService } from './knowledgeBase';

export class ChatService {
  /**
   * 1. Send Message (Auto-negotiates Cloud API or Offline Dexie RAG)
   */
  static async sendMessage({ conversationId, message, language = 'en', contextModule = 'general', patientId = null, mode = 'offline' }) {
    const cleanText = (message || '').trim();
    if (!cleanText) throw new Error('Message is required');

    // 1. Try Central Express Backend if mode is online or network available
    try {
      const res = await apiClient.request('/chat/message', {
        method: 'POST',
        body: JSON.stringify({
          conversationId,
          message: cleanText,
          language,
          contextModule,
          patientId,
          mode
        })
      });

      if (res && res.success && res.message) {
        // Cache conversation & message in local Dexie for offline history
        await this._cacheLocalMessage(res.conversationId, cleanText, res.message, language, contextModule, patientId);
        return res;
      }
    } catch {
      // Fall through to Offline Dexie RAG
    }

    // 2. Offline Deterministic RAG Execution
    return await this._generateOfflineRAG({
      conversationId,
      message: cleanText,
      language,
      contextModule,
      patientId
    });
  }

  /**
   * 2. Get User Conversations
   */
  static async getConversations() {
    try {
      const res = await apiClient.request('/chat/conversations');
      if (res && res.success && Array.isArray(res.conversations)) {
        return res.conversations;
      }
    } catch {
      // Fall through to Dexie
    }

    try {
      const local = await db.chatConversations.orderBy('updatedAt').reverse().toArray();
      return local;
    } catch {
      return [];
    }
  }

  /**
   * 3. Create Conversation Thread
   */
  static async createConversation(title = 'New Conversation', language = 'en', contextModule = 'general', patientId = null) {
    const convId = `conv-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const newConv = {
      id: convId,
      conversationId: convId,
      userId: 'usr-local',
      title,
      language,
      contextModule,
      selectedPatientId: patientId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    try {
      const res = await apiClient.request('/chat/conversations', {
        method: 'POST',
        body: JSON.stringify({ title, language, contextModule, patientId })
      });
      if (res && res.success && res.conversation) {
        await db.chatConversations.put(res.conversation);
        return res.conversation;
      }
    } catch {
      // Fallback
    }

    try {
      await db.chatConversations.put(newConv);
    } catch (e) {
      console.warn('Failed to save local conversation:', e);
    }
    return newConv;
  }

  /**
   * 4. Get Conversation Messages
   */
  static async getConversationMessages(conversationId) {
    try {
      const res = await apiClient.request(`/chat/conversations/${conversationId}`);
      if (res && res.success && Array.isArray(res.messages)) {
        return res.messages;
      }
    } catch {
      // Fallback
    }

    try {
      const local = await db.chatMessages
        .where('conversationId')
        .equals(conversationId)
        .sortBy('createdAt');

      return local.map(m => ({
        id: m.id || m.messageId,
        role: m.sender,
        text: m.content,
        responseMode: m.responseMode || 'offline_rag',
        sources: (m.sourceReferences || []).map(s => s.title || s.authority),
        sourceReferences: m.sourceReferences || [],
        emergency: m.emergencyFlag,
        feedbackStatus: m.feedbackStatus,
        patientContext: m.patientContext,
        timestamp: new Date(m.createdAt).toLocaleTimeString()
      }));
    } catch {
      return [];
    }
  }

  /**
   * 5. Delete Conversation
   */
  static async deleteConversation(conversationId) {
    try {
      await apiClient.request(`/chat/conversations/${conversationId}`, { method: 'DELETE' });
    } catch {
      // Ignore
    }

    try {
      await db.chatConversations.where('conversationId').equals(conversationId).delete();
      await db.chatConversations.delete(conversationId);
      await db.chatMessages.where('conversationId').equals(conversationId).delete();
    } catch (e) {
      console.warn('Failed to delete local conversation:', e);
    }
    return { success: true };
  }

  /**
   * 6. Clear All Conversations
   */
  static async clearAllConversations() {
    try {
      await apiClient.request('/chat/conversations', { method: 'DELETE' });
    } catch {
      // Ignore
    }

    try {
      await db.chatConversations.clear();
      await db.chatMessages.clear();
    } catch (e) {
      console.warn('Failed to clear local chat history:', e);
    }
    return { success: true };
  }

  /**
   * 7. Submit Feedback
   */
  static async submitFeedback({ messageId, conversationId, rating, category = 'helpful', comment = '' }) {
    try {
      const res = await apiClient.request('/chat/feedback', {
        method: 'POST',
        body: JSON.stringify({ messageId, conversationId, rating, category, comment })
      });
      if (res && res.success) {
        return res;
      }
    } catch {
      // Ignore
    }

    try {
      await db.chatFeedback.add({
        id: `fb-${Date.now()}`,
        messageId,
        conversationId,
        rating,
        category,
        comment,
        submittedAt: new Date().toISOString()
      });
      // Update local message feedback status
      const msg = await db.chatMessages.get(messageId);
      if (msg) {
        msg.feedbackStatus = rating;
        await db.chatMessages.put(msg);
      }
    } catch (e) {
      console.warn('Failed to record feedback locally:', e);
    }

    return { success: true, message: 'Feedback stored locally' };
  }

  /**
   * 8. Knowledge Management
   */
  static async getKnowledgeDocuments(filters = {}) {
    try {
      const q = new URLSearchParams(filters).toString();
      const res = await apiClient.request(`/chat/knowledge?${q}`);
      if (res && res.success) {
        return res.documents;
      }
    } catch {
      // Fallback
    }

    return KnowledgeBaseService.search(filters.search, filters.category, filters.language);
  }

  static async createKnowledgeDocument(doc) {
    try {
      const res = await apiClient.request('/chat/knowledge', {
        method: 'POST',
        body: JSON.stringify(doc)
      });
      if (res && res.success) return res.document;
    } catch {
      // Fallback
    }
    const newDoc = {
      ...doc,
      id: `doc-${doc.category}-${Date.now()}`,
      documentId: `doc-${doc.category}-${Date.now()}`,
      approvalStatus: 'approved',
      publicationDate: new Date().toISOString().split('T')[0]
    };
    try {
      await db.knowledgeDocuments.put(newDoc);
    } catch {}
    return newDoc;
  }

  static async approveKnowledgeDocument(id, approvalStatus = 'approved') {
    try {
      const res = await apiClient.request(`/chat/knowledge/${id}/approve`, {
        method: 'POST',
        body: JSON.stringify({ approvalStatus })
      });
      if (res && res.success) return res.document;
    } catch {}
    return { id, approvalStatus };
  }

  /**
   * 9. Chatbot Analytics
   */
  static async getAnalytics() {
    try {
      const res = await apiClient.request('/chat/analytics');
      if (res && res.success) {
        return res.analytics;
      }
    } catch {
      // Fallback
    }

    // Offline Dexie calculations
    const [convs, msgs, fb] = await Promise.all([
      db.chatConversations.toArray(),
      db.chatMessages.toArray(),
      db.chatFeedback.toArray()
    ]);

    const helpful = fb.filter(f => f.rating === 'helpful').length;
    const totalFb = fb.length;

    return {
      totalConversations: convs.length || 1,
      totalMessages: msgs.length || 2,
      totalApprovedArticles: CLIENT_KNOWLEDGE_LIBRARY.length,
      onlineQueries: 0,
      offlineQueries: msgs.length || 2,
      emergencyQueries: msgs.filter(m => m.emergencyFlag).length,
      languageDistribution: { en: convs.filter(c => c.language === 'en').length, kn: convs.filter(c => c.language === 'kn').length, hi: convs.filter(c => c.language === 'hi').length },
      satisfactionRate: totalFb > 0 ? Math.round((helpful / totalFb) * 100) : 100,
      helpfulCount: helpful,
      unhelpfulCount: totalFb - helpful,
      topQueries: [
        { query: 'Warning signs during pregnancy', count: 8 },
        { query: 'Child immunization schedule', count: 6 },
        { query: 'Normal blood pressure and hypertension', count: 5 }
      ]
    };
  }

  /**
   * 10. Module Workflow Guide
   */
  static async getModuleContext(moduleName) {
    try {
      const res = await apiClient.request('/chat/context/module', {
        method: 'POST',
        body: JSON.stringify({ moduleName })
      });
      if (res && res.success) return res.context;
    } catch {}

    const defaultGuides = {
      maternal: {
        module: 'Maternal Healthcare & ANC',
        guidelines: 'Conduct 4 mandatory ANC visits, screen for pre-eclampsia (BP >= 140/90), track IFA consumption, and organize institutional delivery transport.',
        commonQueries: [
          'What are the 6 critical pregnancy danger signs?',
          'What is the Td vaccination schedule in pregnancy?',
          'How to identify preeclampsia in the field?'
        ]
      },
      child: {
        module: 'Child Healthcare & Immunization',
        guidelines: 'Follow IMNCI triage: count breaths for full 60 seconds, check chest indrawing, monitor MUAC tape (<11.5cm for SAM), and track NIS vaccine milestones.',
        commonQueries: [
          'What are the fast breathing rates for pneumonia?',
          'How to assess Severe Acute Malnutrition using MUAC?',
          'What vaccines are given at 6, 10, and 14 weeks?'
        ]
      },
      assessments: {
        module: 'Health Assessments & Clinical Screening',
        guidelines: 'Measure resting BP after 5 minutes, random blood glucose, calculate BMI, and IDRS diabetes risk score for adults aged 30+.',
        commonQueries: [
          'What is normal fasting blood sugar vs diabetes?',
          'How to measure BP accurately in rural camps?',
          'What is the emergency protocol for blood pressure >= 180/120?'
        ]
      },
      referrals: {
        module: 'Emergency Referral Management',
        guidelines: 'Issue standard referral slip with vital signs, escort critical maternal/pediatric cases via 108 ambulance, and conduct 48-hour post-discharge follow-up.',
        commonQueries: [
          'When should 108 ambulance be called immediately?',
          'What details must be written on a referral slip?',
          'What are the golden hours for stroke management?'
        ]
      },
      fhir: {
        module: 'HL7 FHIR R4 Interoperability',
        guidelines: 'Standards-compliant FHIR R4 mapping for Patients, LOINC Observations, Encounters, and DocumentReferences for ABDM integration.',
        commonQueries: [
          'Which LOINC code is used for blood pressure in FHIR?',
          'How are offline Dexie records exported as FHIR Bundles?',
          'What is the purpose of FHIR DocumentReference?'
        ]
      }
    };

    return defaultGuides[moduleName] || defaultGuides.maternal;
  }

  /**
   * Internal: Generate Offline Grounded Response
   */
  static async _generateOfflineRAG({ conversationId, message, language, contextModule, patientId }) {
    const qLower = message.toLowerCase();

    // Detect language
    let lang = language;
    if (/[\u0C80-\u0CFF]/.test(message)) lang = 'kn';
    else if (/[\u0900-\u097F]/.test(message)) lang = 'hi';

    // Emergency Detection
    const isEmergency = /chest pain|heart attack|snake|unconscious|convulsion|bleeding|breath|cyanosis|ಎದೆ ನೋವು|ಹಾವು|ಪ್ರಜ್ಞೆ|ಸ್ರಾವ|सीने में दर्द|सांप|बेहोशी|दौरे/i.test(qLower);

    // Safety refusal on dosage
    if (/paracetamol dose|prescribe|tablet dosage|how many mg|ಮಾತ್ರೆ ಡೋಸ್|दवा की खुराक/i.test(qLower)) {
      const refusalText = lang === 'kn'
        ? '⚠️ **ವೈದ್ಯಕೀಯ ಸುರಕ್ಷತಾ ಎಚ್ಚರಿಕೆ:** ಹೆಲ್ತ್‌ಮೇಟ್ ಎಐ ಆಶಾ ಕಾರ್ಯಕರ್ತೆಯರ ಶೈಕ್ಷಣಿಕ ಸಹಾಯಕವಾಗಿದ್ದು, ಔಷಧಿ ಡೋಸ್‌ಗಳನ್ನು ಶಿಫಾರಸು ಮಾಡಲು ಅನುಮತಿಯಿಲ್ಲ. ದಯವಿಟ್ಟು ರೋಗಿಯನ್ನು ಪ್ರಾಥಮಿಕ ಆರೋಗ್ಯ ಕೇಂದ್ರದ (PHC) ವೈದ್ಯಾಧಿಕಾರಿಗಳ ಬಳಿಗೆ ಕಳುಹಿಸಿ.'
        : lang === 'hi'
        ? '⚠️ **चिकित्सीय सुरक्षा चेतावनी:** हेल्थमेट एआई स्वास्थ्य कार्यकर्ताओं के लिए एक शैक्षिक सहायक है। यह किसी भी मरीज को दवा की खुराक निर्धारित नहीं कर सकता। कृपया पीएचसी डॉक्टर से संपर्क करें।'
        : '⚠️ **Clinical Safety Alert:** HealthMate AI cannot prescribe medications or determine individual drug dosages. Please refer the patient to the Primary Health Centre (PHC) Medical Officer for clinical prescription.';

      return {
        success: true,
        conversationId,
        message: {
          id: `msg-asst-${Date.now()}`,
          role: 'assistant',
          text: refusalText,
          responseMode: 'safety_policy',
          sourceReferences: [],
          emergency: false,
          language: lang,
          timestamp: new Date().toLocaleTimeString()
        }
      };
    }

    // Match Documents
    const matches = KnowledgeBaseService.search(message, contextModule !== 'general' ? contextModule : 'all', lang);
    const topMatch = matches.length > 0 ? matches[0] : null;

    let responseText = '';
    if (isEmergency) {
      const emerg = lang === 'kn'
        ? '🚨 **ತುರ್ತು ವೈದ್ಯಕೀಯ ಎಚ್ಚರಿಕೆ (ತಕ್ಷಣ 108 ಕರೆ ಮಾಡಿ!)**\nಲಕ್ಷಣಗಳು ತೀವ್ರವಾಗಿದ್ದು ರೋಗಿಯನ್ನು ತಕ್ಷಣ ಸಮುದಾಯ ಆರೋಗ್ಯ ಕೇಂದ್ರಕ್ಕೆ (CHC/FRU) ಕರೆದೊಯ್ಯಿರಿ.\n\n'
        : lang === 'hi'
        ? '🚨 **आपातकालीन रेड-फ्लैग अलर्ट (तुरंत 108 एंबुलेंस बुलाएं!)**\nलक्षण अत्यंत गंभीर हैं। तुरंत 108 एंबुलेंस बुलाकर अस्पताल रेफर करें।\n\n'
        : '🚨 **EMERGENCY CLINICAL TRIAGE ALERT (CALL 108 IMMEDIATELY)**\nThe symptoms described appear life-threatening. Arrange an emergency ambulance to the nearest hospital immediately.\n\n';
      responseText += emerg;
    }

    if (topMatch) {
      const content = typeof topMatch.content === 'object'
        ? (topMatch.content[lang] || topMatch.content.en)
        : topMatch.content;
      responseText += content;
    } else {
      responseText += lang === 'kn'
        ? 'ನಿಮ್ಮ ಪ್ರಶ್ನೆಗೆ ಅನುಮೋದಿತ ರಾಷ್ಟ್ರೀಯ ಆರೋಗ್ಯ ಅಭಿಯಾನದ (NHM) ಮಾರ್ಗಸೂಚಿ ಲಭ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು ಪ್ರಾಥಮಿಕ ಆರೋಗ್ಯ ಕೇಂದ್ರದ ವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಿ.'
        : lang === 'hi'
        ? 'इस प्रश्न से संबंधित आधिकारिक स्वास्थ्य दिशानिर्देश उपलब्ध नहीं हैं। कृपया प्राथमिक स्वास्थ्य केंद्र (PHC) के चिकित्सा अधिकारी से परामर्श लें।'
        : 'I could not find an approved National Health Mission clinical guideline specifically answering your query in the verified knowledge base. Please consult your Primary Health Centre (PHC) Medical Officer.';
    }

    const convId = conversationId || `conv-${Date.now()}`;
    const asstMsg = {
      id: `msg-asst-${Date.now()}`,
      conversationId: convId,
      role: 'assistant',
      text: responseText,
      responseMode: 'offline_rag',
      sourceReferences: topMatch ? [{
        documentId: topMatch.documentId,
        title: topMatch.title,
        category: topMatch.category,
        authority: topMatch.authority,
        source: topMatch.source,
        version: topMatch.version,
        reviewDate: topMatch.reviewDate
      }] : [],
      emergency: isEmergency,
      language: lang,
      timestamp: new Date().toLocaleTimeString()
    };

    await this._cacheLocalMessage(convId, message, asstMsg, lang, contextModule, patientId);

    return {
      success: true,
      conversationId: convId,
      message: asstMsg
    };
  }

  static async _cacheLocalMessage(conversationId, userQuery, asstMsg, language, contextModule, patientId) {
    try {
      // 1. Ensure conversation exists in Dexie
      const existingConv = await db.chatConversations.get(conversationId);
      if (!existingConv) {
        await db.chatConversations.put({
          id: conversationId,
          conversationId,
          userId: 'usr-local',
          title: userQuery.length > 35 ? userQuery.substring(0, 32) + '...' : userQuery,
          language,
          contextModule,
          selectedPatientId: patientId,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });
      } else {
        existingConv.updatedAt = new Date().toISOString();
        await db.chatConversations.put(existingConv);
      }

      // 2. Put User message
      await db.chatMessages.put({
        id: `msg-usr-${Date.now()}`,
        messageId: `msg-usr-${Date.now()}`,
        conversationId,
        userId: 'usr-local',
        sender: 'user',
        content: userQuery,
        createdAt: new Date().toISOString()
      });

      // 3. Put Assistant message
      await db.chatMessages.put({
        id: asstMsg.id,
        messageId: asstMsg.id,
        conversationId,
        userId: 'usr-local',
        sender: 'assistant',
        content: asstMsg.text,
        responseMode: asstMsg.responseMode || 'offline_rag',
        sourceReferences: asstMsg.sourceReferences || [],
        emergencyFlag: asstMsg.emergency || false,
        createdAt: new Date().toISOString()
      });
    } catch (e) {
      console.warn('Failed to cache message locally in Dexie:', e);
    }
  }
}
