import { Router } from 'express';
import { ChatController } from '../controllers/chatController.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';

const router = Router();

// Require valid authentication token for all chat endpoints
router.use(authenticate);

// 1. Messaging & Conversations
router.post('/message', ChatController.sendMessage);
router.get('/conversations', ChatController.getConversations);
router.post('/conversations', ChatController.createConversation);
router.get('/conversations/:id', ChatController.getConversationMessages);
router.delete('/conversations/:id', ChatController.deleteConversation);
router.delete('/conversations', ChatController.clearAllConversations);

// 2. Feedback
router.post('/feedback', ChatController.submitFeedback);

// 3. Knowledge Management (Admin & Doctor)
router.get('/knowledge', ChatController.getKnowledgeDocuments);
router.post('/knowledge', authorize(['admin', 'doctor']), ChatController.createKnowledgeDocument);
router.put('/knowledge/:id', authorize(['admin', 'doctor']), ChatController.updateKnowledgeDocument);
router.post('/knowledge/:id/approve', authorize(['admin']), ChatController.approveKnowledgeDocument);

// 4. Chatbot Analytics (Admin, Doctor, ASHA)
router.get('/analytics', authorize(['admin', 'doctor', 'asha']), ChatController.getAnalytics);

// 5. Context-Aware Assistance
router.post('/context/patient', authorize(['admin', 'doctor', 'asha']), ChatController.getPatientContext);
router.post('/context/module', ChatController.getModuleContext);

export default router;
