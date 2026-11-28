/**
 * OFFLINE HEALTH - HealthMate AI Chatbot Controller
 * Full REST API for Multilingual Healthcare Chatbot, RAG, Knowledge Management & Analytics
 */

import { Models } from '../models/schemas.js';
import { RAGService } from '../services/ragService.js';
import { AIProviderService } from '../services/aiProviderService.js';
import { APPROVED_KNOWLEDGE_DOCUMENTS } from '../services/knowledgeService.js';

export class ChatController {
  /**
   * 1. Send Message & Receive Grounded Answer
   */
  static async sendMessage(req, res) {
    const startTime = Date.now();
    try {
      const {
        conversationId,
        message,
        language = 'en',
        contextModule = 'general',
        patientId = null,
        mode = 'offline' // 'offline' or 'online'
      } = req.body;

      if (!message || !message.trim()) {
        return res.status(400).json({ success: false, error: 'Message content is required' });
      }

      const userId = req.user?.id || 'usr-anonymous';
      const userRole = req.user?.role || 'asha';
      const cleanText = message.trim();

      // Ensure Conversation Exists
      let convId = conversationId;
      let conversation;
      if (convId) {
        conversation = await Models.ChatConversation.findOne({
          $or: [{ id: convId }, { conversationId: convId }]
        });
      }

      if (!conversation) {
        convId = `conv-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
        conversation = await Models.ChatConversation.create({
          id: convId,
          conversationId: convId,
          userId,
          title: cleanText.length > 35 ? cleanText.substring(0, 32) + '...' : cleanText,
          language: language || 'en',
          contextModule: contextModule || 'general',
          selectedPatientId: patientId || null
        });
      }

      // 1. Save User Message
      const userMessageId = `msg-usr-${Date.now()}`;
      await Models.ChatMessage.create({
        id: userMessageId,
        messageId: userMessageId,
        conversationId: convId,
        userId,
        sender: 'user',
        content: cleanText,
        contextModule,
        createdAt: new Date()
      });

      // 2. Fetch Authorized Patient Context if patientId provided
      let patientContext = null;
      if (patientId) {
        try {
          const patient = await Models.Patient.findOne({
            $or: [{ patientId }, { id: patientId }]
          });
          if (patient) {
            const [recentAssessments, recentReferrals] = await Promise.all([
              Models.HealthAssessment.find({ patientId: patient.patientId || patient.id }),
              Models.Referral.find({ patientId: patient.patientId || patient.id })
            ]);

            const lastAssessment = recentAssessments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
            patientContext = {
              name: patient.name,
              age: patient.age,
              gender: patient.gender,
              village: patient.villageHamlet,
              riskLevel: patient.riskLevel,
              recentBp: lastAssessment ? `${lastAssessment.systolicBp}/${lastAssessment.diastolicBp}` : 'Not recorded',
              recentPulse: lastAssessment?.pulse || 'N/A',
              recentGlucose: lastAssessment?.bloodGlucose || 'N/A',
              conditions: patient.conditions || 'None flagged',
              referralsCount: recentReferrals.length
            };
          }
        } catch (err) {
          console.warn('[ChatController] Patient context lookup failed:', err.message);
        }
      }

      // 3. Grounded RAG Retrieval
      const ragResult = await RAGService.generateGroundedAnswer({
        query: cleanText,
        contextModule,
        language,
        user: req.user
      });

      let finalContent = ragResult.content;
      let finalMode = 'offline_rag';

      // 4. Try Online AI Provider if requested and online
      if (mode === 'online' && AIProviderService.isProviderConfigured() && !ragResult.emergencyFlag) {
        try {
          const onlineText = await AIProviderService.generateOnlineResponse({
            query: cleanText,
            contextPassages: ragResult.sourceReferences,
            language: ragResult.language,
            activeModule: contextModule,
            patientContext
          });

          if (onlineText) {
            finalContent = onlineText;
            finalMode = 'online_ai';
          }
        } catch (onlineErr) {
          console.warn('[ChatController] Online AI generation fallback to extractive RAG:', onlineErr.message);
        }
      }

      // 5. Save Assistant Response Message
      const assistantMessageId = `msg-asst-${Date.now()}`;
      const assistantMessage = await Models.ChatMessage.create({
        id: assistantMessageId,
        messageId: assistantMessageId,
        conversationId: convId,
        userId,
        sender: 'assistant',
        content: finalContent,
        responseMode: finalMode,
        sourceReferences: ragResult.sourceReferences,
        emergencyFlag: ragResult.emergencyFlag,
        contextModule,
        patientContext,
        feedbackStatus: null,
        createdAt: new Date()
      });

      // 6. Update Conversation Timestamp
      await Models.ChatConversation.updateOne(
        { $or: [{ id: convId }, { conversationId: convId }] },
        { updatedAt: new Date(), language: ragResult.language }
      );

      // 7. Log Usage & Analytics
      const responseTimeMs = Date.now() - startTime;
      await Models.ChatUsageLog.create({
        id: `log-${Date.now()}`,
        userId,
        conversationId: convId,
        query: cleanText,
        detectedLanguage: ragResult.language,
        mode: finalMode,
        retrievalSuccess: ragResult.sourceReferences.length > 0,
        sourcesRetrievedCount: ragResult.sourceReferences.length,
        emergencyDetected: ragResult.emergencyFlag,
        responseTimeMs,
        timestamp: new Date()
      });

      res.json({
        success: true,
        conversationId: convId,
        message: {
          id: assistantMessageId,
          conversationId: convId,
          role: 'assistant',
          text: finalContent,
          responseMode: finalMode,
          sourceReferences: ragResult.sourceReferences,
          emergency: ragResult.emergencyFlag,
          language: ragResult.language,
          patientContext: patientContext ? { name: patientContext.name, risk: patientContext.riskLevel } : null,
          timestamp: new Date().toLocaleTimeString()
        }
      });
    } catch (err) {
      console.error('[ChatController] sendMessage error:', err);
      res.status(500).json({ success: false, error: err.message });
    }
  }

  /**
   * 2. Get User Conversations
   */
  static async getConversations(req, res) {
    try {
      const userId = req.user?.id;
      const filter = { isArchived: false };
      if (userId && req.user.role !== 'admin') {
        filter.userId = userId;
      }

      const convs = await Models.ChatConversation.find(filter);
      const sorted = convs.sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0));

      res.json({
        success: true,
        conversations: sorted
      });
    } catch (err) {
      console.error('[ChatController] getConversations error:', err);
      res.status(500).json({ success: false, error: err.message });
    }
  }

  /**
   * 3. Create Conversation
   */
  static async createConversation(req, res) {
    try {
      const { title = 'New Conversation', language = 'en', contextModule = 'general', patientId = null } = req.body;
      const userId = req.user?.id || 'usr-anonymous';
      const convId = `conv-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

      const newConv = await Models.ChatConversation.create({
        id: convId,
        conversationId: convId,
        userId,
        title,
        language,
        contextModule,
        selectedPatientId: patientId,
        isArchived: false
      });

      res.json({
        success: true,
        conversation: newConv
      });
    } catch (err) {
      console.error('[ChatController] createConversation error:', err);
      res.status(500).json({ success: false, error: err.message });
    }
  }

  /**
   * 4. Get Messages for a Conversation
   */
  static async getConversationMessages(req, res) {
    try {
      const { id } = req.params;
      const msgs = await Models.ChatMessage.find({
        conversationId: id
      });

      const formatted = msgs
        .sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0))
        .map(m => ({
          id: m.id || m.messageId,
          role: m.sender,
          text: m.content,
          responseMode: m.responseMode,
          sources: (m.sourceReferences || []).map(s => s.title || s.authority),
          sourceReferences: m.sourceReferences || [],
          emergency: m.emergencyFlag,
          feedbackStatus: m.feedbackStatus,
          patientContext: m.patientContext,
          timestamp: new Date(m.createdAt).toLocaleTimeString()
        }));

      res.json({
        success: true,
        conversationId: id,
        messages: formatted
      });
    } catch (err) {
      console.error('[ChatController] getConversationMessages error:', err);
      res.status(500).json({ success: false, error: err.message });
    }
  }

  /**
   * 5. Delete Conversation
   */
  static async deleteConversation(req, res) {
    try {
      const { id } = req.params;
      await Models.ChatConversation.deleteOne({ $or: [{ id }, { conversationId: id }] });
      await Models.ChatMessage.deleteMany({ conversationId: id });

      res.json({ success: true, message: 'Conversation deleted successfully' });
    } catch (err) {
      console.error('[ChatController] deleteConversation error:', err);
      res.status(500).json({ success: false, error: err.message });
    }
  }

  /**
   * 6. Clear All Conversations for Current User
   */
  static async clearAllConversations(req, res) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(400).json({ success: false, error: 'User ID required' });
      }

      const userConvs = await Models.ChatConversation.find({ userId });
      for (const c of userConvs) {
        await Models.ChatMessage.deleteMany({ conversationId: c.conversationId || c.id });
      }
      await Models.ChatConversation.deleteMany({ userId });

      res.json({ success: true, message: 'All user conversations cleared' });
    } catch (err) {
      console.error('[ChatController] clearAllConversations error:', err);
      res.status(500).json({ success: false, error: err.message });
    }
  }

  /**
   * 7. Submit Feedback on a Message
   */
  static async submitFeedback(req, res) {
    try {
      const { messageId, conversationId, rating, category = 'helpful', comment = '' } = req.body;
      const userId = req.user?.id || 'usr-anonymous';

      if (!messageId || !rating) {
        return res.status(400).json({ success: false, error: 'MessageId and rating (helpful/unhelpful) are required' });
      }

      const feedbackId = `fb-${Date.now()}`;
      await Models.ChatFeedback.create({
        id: feedbackId,
        messageId,
        conversationId,
        userId,
        rating,
        category,
        comment,
        status: 'pending',
        submittedAt: new Date()
      });

      // Update message feedback status
      await Models.ChatMessage.updateOne(
        { $or: [{ id: messageId }, { messageId }] },
        { feedbackStatus: rating, feedbackComment: comment }
      );

      res.json({ success: true, message: 'Feedback recorded successfully', feedbackId });
    } catch (err) {
      console.error('[ChatController] submitFeedback error:', err);
      res.status(500).json({ success: false, error: err.message });
    }
  }

  /**
   * 8. Knowledge Base Management: List Documents
   */
  static async getKnowledgeDocuments(req, res) {
    try {
      const { category, language, status, search } = req.query;
      let docs = await Models.KnowledgeDocument.find();

      // Seed if empty
      if (docs.length === 0) {
        for (const doc of APPROVED_KNOWLEDGE_DOCUMENTS) {
          await Models.KnowledgeDocument.create({
            id: doc.documentId,
            documentId: doc.documentId,
            title: doc.title,
            category: doc.category,
            language: 'en',
            content: typeof doc.content === 'object' ? doc.content.en : doc.content,
            summary: doc.summary,
            keywords: doc.keywords,
            source: doc.source,
            authority: doc.authority,
            publicationDate: doc.publicationDate,
            reviewDate: doc.reviewDate,
            version: doc.version,
            approvalStatus: doc.approvalStatus,
            emergency: doc.emergency
          });
        }
        docs = await Models.KnowledgeDocument.find();
      }

      let filtered = [...docs];
      if (category && category !== 'all') {
        filtered = filtered.filter(d => d.category === category);
      }
      if (status && status !== 'all') {
        filtered = filtered.filter(d => d.approvalStatus === status);
      }
      if (search) {
        const sLower = search.toLowerCase();
        filtered = filtered.filter(d =>
          (d.title || '').toLowerCase().includes(sLower) ||
          (d.summary || '').toLowerCase().includes(sLower) ||
          (d.keywords || []).some(k => k.toLowerCase().includes(sLower))
        );
      }

      res.json({
        success: true,
        count: filtered.length,
        documents: filtered
      });
    } catch (err) {
      console.error('[ChatController] getKnowledgeDocuments error:', err);
      res.status(500).json({ success: false, error: err.message });
    }
  }

  /**
   * 9. Knowledge Base Management: Create Document (Admin / Doctor)
   */
  static async createKnowledgeDocument(req, res) {
    try {
      const {
        title,
        category,
        language = 'en',
        content,
        summary = '',
        keywords = [],
        source = 'National Health Mission',
        authority = 'Ministry of Health & Family Welfare',
        version = '1.0',
        approvalStatus = 'approved',
        emergency = false
      } = req.body;

      if (!title || !category || !content) {
        return res.status(400).json({ success: false, error: 'Title, category, and content are required' });
      }

      const documentId = `doc-${category}-${Date.now()}`;
      const newDoc = await Models.KnowledgeDocument.create({
        id: documentId,
        documentId,
        title,
        category,
        language,
        content,
        summary,
        keywords: Array.isArray(keywords) ? keywords : keywords.split(',').map(s => s.trim()),
        source,
        authority,
        publicationDate: new Date().toISOString().split('T')[0],
        reviewDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        version,
        approvalStatus,
        emergency: Boolean(emergency),
        createdBy: req.user?.username || 'admin',
        updatedAt: new Date()
      });

      res.status(201).json({ success: true, document: newDoc });
    } catch (err) {
      console.error('[ChatController] createKnowledgeDocument error:', err);
      res.status(500).json({ success: false, error: err.message });
    }
  }

  /**
   * 10. Knowledge Base Management: Update Document (Admin / Doctor)
   */
  static async updateKnowledgeDocument(req, res) {
    try {
      const { id } = req.params;
      const updates = req.body;

      const updated = await Models.KnowledgeDocument.findOneAndUpdate(
        { $or: [{ id }, { documentId: id }] },
        { ...updates, lastUpdatedBy: req.user?.username || 'admin', updatedAt: new Date() },
        { new: true }
      );

      if (!updated) {
        return res.status(404).json({ success: false, error: 'Document not found' });
      }

      res.json({ success: true, document: updated });
    } catch (err) {
      console.error('[ChatController] updateKnowledgeDocument error:', err);
      res.status(500).json({ success: false, error: err.message });
    }
  }

  /**
   * 11. Knowledge Base Management: Approve Document (Admin)
   */
  static async approveKnowledgeDocument(req, res) {
    try {
      const { id } = req.params;
      const { approvalStatus = 'approved' } = req.body;

      const updated = await Models.KnowledgeDocument.findOneAndUpdate(
        { $or: [{ id }, { documentId: id }] },
        { approvalStatus, lastUpdatedBy: req.user?.username || 'admin', updatedAt: new Date() },
        { new: true }
      );

      if (!updated) {
        return res.status(404).json({ success: false, error: 'Document not found' });
      }

      res.json({ success: true, document: updated });
    } catch (err) {
      console.error('[ChatController] approveKnowledgeDocument error:', err);
      res.status(500).json({ success: false, error: err.message });
    }
  }

  /**
   * 12. Chatbot Analytics (Admin Dashboard)
   */
  static async getAnalytics(req, res) {
    try {
      const [totalConversations, totalMessages, usageLogs, feedbacks, totalDocs] = await Promise.all([
        Models.ChatConversation.countDocuments(),
        Models.ChatMessage.countDocuments(),
        Models.ChatUsageLog.find(),
        Models.ChatFeedback.find(),
        Models.KnowledgeDocument.countDocuments({ approvalStatus: 'approved' })
      ]);

      const onlineQueries = usageLogs.filter(l => l.mode === 'online_ai' || l.mode === 'online').length;
      const offlineQueries = usageLogs.filter(l => l.mode === 'offline_rag' || l.mode === 'offline').length;
      const emergencyQueries = usageLogs.filter(l => l.emergencyDetected).length;

      // Language distribution
      const langDist = {
        en: usageLogs.filter(l => l.detectedLanguage === 'en').length,
        kn: usageLogs.filter(l => l.detectedLanguage === 'kn').length,
        hi: usageLogs.filter(l => l.detectedLanguage === 'hi').length
      };

      // Feedback stats
      const helpfulCount = feedbacks.filter(f => f.rating === 'helpful').length;
      const unhelpfulCount = feedbacks.filter(f => f.rating === 'unhelpful').length;
      const totalFeedback = helpfulCount + unhelpfulCount;
      const satisfactionRate = totalFeedback > 0 ? Math.round((helpfulCount / totalFeedback) * 100) : 100;

      // Top queries
      const queryCounts = {};
      usageLogs.forEach(l => {
        if (l.query) {
          const q = l.query.trim().toLowerCase();
          queryCounts[q] = (queryCounts[q] || 0) + 1;
        }
      });

      const topQueries = Object.entries(queryCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([query, count]) => ({ query, count }));

      res.json({
        success: true,
        analytics: {
          totalConversations,
          totalMessages,
          totalApprovedArticles: totalDocs || APPROVED_KNOWLEDGE_DOCUMENTS.length,
          onlineQueries,
          offlineQueries: offlineQueries || usageLogs.length,
          emergencyQueries,
          languageDistribution: langDist,
          satisfactionRate,
          helpfulCount,
          unhelpfulCount,
          topQueries
        }
      });
    } catch (err) {
      console.error('[ChatController] getAnalytics error:', err);
      res.status(500).json({ success: false, error: err.message });
    }
  }

  /**
   * 13. Authorized Patient Fact Sheet Context Summary
   */
  static async getPatientContext(req, res) {
    try {
      const { patientId } = req.body;
      if (!patientId) {
        return res.status(400).json({ success: false, error: 'Patient ID required' });
      }

      const patient = await Models.Patient.findOne({
        $or: [{ patientId }, { id: patientId }]
      });

      if (!patient) {
        return res.status(404).json({ success: false, error: 'Patient not found' });
      }

      const [assessments, maternal, child, referrals] = await Promise.all([
        Models.HealthAssessment.find({ patientId: patient.patientId || patient.id }),
        Models.MaternalRecord.find({ patientId: patient.patientId || patient.id }),
        Models.ChildRecord.find({ patientId: patient.patientId || patient.id }),
        Models.Referral.find({ patientId: patient.patientId || patient.id })
      ]);

      const lastAssessment = assessments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];

      res.json({
        success: true,
        patientSummary: {
          patientId: patient.patientId || patient.id,
          name: patient.name,
          age: patient.age,
          gender: patient.gender,
          village: patient.villageHamlet,
          riskLevel: patient.riskLevel || 'standard',
          assessmentsCount: assessments.length,
          latestVitals: lastAssessment ? {
            bp: `${lastAssessment.systolicBp}/${lastAssessment.diastolicBp} mmHg`,
            pulse: `${lastAssessment.pulse} bpm`,
            spo2: `${lastAssessment.spo2}%`,
            glucose: lastAssessment.bloodGlucose ? `${lastAssessment.bloodGlucose} mg/dL` : 'Not tested',
            date: lastAssessment.createdAt
          } : null,
          isMaternalCohort: maternal.length > 0,
          isChildCohort: child.length > 0,
          pendingReferrals: referrals.filter(r => r.status === 'pending').length
        }
      });
    } catch (err) {
      console.error('[ChatController] getPatientContext error:', err);
      res.status(500).json({ success: false, error: err.message });
    }
  }

  /**
   * 14. Module Workflow Context Guide
   */
  static async getModuleContext(req, res) {
    try {
      const { moduleName } = req.body;
      const guides = {
        maternal: {
          module: 'Maternal Healthcare & ANC',
          guidelines: 'Conduct 4 mandatory ANC visits, screen for pre-eclampsia (BP >= 140/90), track IFA 180-day consumption, and organize institutional delivery transport.',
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
          guidelines: 'Standards-compliant FHIR R4 (v4.0.1) mapping for Patients, LOINC Observations, Encounters, and DocumentReferences for ABDM integration.',
          commonQueries: [
            'Which LOINC code is used for blood pressure in FHIR?',
            'How are offline Dexie records exported as FHIR Bundles?',
            'What is the purpose of FHIR DocumentReference?'
          ]
        }
      };

      const selected = guides[moduleName] || {
        module: 'General Healthcare Protocol',
        guidelines: 'General primary healthcare screening, National Health Mission protocols, and emergency triage for community health workers.',
        commonQueries: [
          'What are the emergency red-flag warning signs?',
          'What is the schedule of Home Based Newborn Care visits?',
          'How to identify severe dehydration in a child?'
        ]
      };

      res.json({ success: true, context: selected });
    } catch (err) {
      console.error('[ChatController] getModuleContext error:', err);
      res.status(500).json({ success: false, error: err.message });
    }
  }
}
