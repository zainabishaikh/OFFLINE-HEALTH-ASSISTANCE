import express from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { TelemedicineController } from '../controllers/telemedicineController.js';

const router = express.Router();

// All telemedicine endpoints require valid JWT authentication
router.use(authenticate);

// Dashboard & Directory
router.get('/dashboard', TelemedicineController.getDashboard);
router.get('/doctors', TelemedicineController.listDoctors);

// Consultation Request Management
router.post('/consultations', TelemedicineController.createConsultation);
router.get('/consultations', TelemedicineController.listConsultations);
router.get('/consultations/:id', TelemedicineController.getConsultationById);
router.put('/consultations/:id', TelemedicineController.updateConsultation);
router.patch('/consultations/:id/status', TelemedicineController.updateStatus);

// Doctor Workspace (Doctor / Admin only)
router.get('/doctor/consultations', authorize(['doctor', 'admin']), TelemedicineController.getDoctorConsultations);
router.post('/consultations/:id/accept', authorize(['doctor', 'admin']), TelemedicineController.acceptConsultation);
router.post('/consultations/:id/reject', authorize(['doctor', 'admin']), TelemedicineController.rejectConsultation);
router.post('/consultations/:id/respond', authorize(['doctor', 'admin']), TelemedicineController.respondToConsultation);
router.post('/consultations/:id/complete', authorize(['doctor', 'admin']), TelemedicineController.completeConsultation);

// Consultation Messaging
router.get('/consultations/:id/messages', TelemedicineController.getMessages);
router.post('/consultations/:id/messages', TelemedicineController.sendMessage);

// Secure Medical Document & Audio Attachments
router.post('/consultations/:id/attachments', express.json({ limit: '16mb' }), TelemedicineController.uploadAttachment);
router.get('/attachments/:id', TelemedicineController.getAttachment);

// Store-and-Forward Synchronization
router.post('/sync', TelemedicineController.syncStoreAndForward);
router.get('/sync/status', TelemedicineController.getSyncStatus);
router.post('/sync/retry', TelemedicineController.retrySync);

// Optional Live WebRTC Video Consultation & Signaling
router.post('/video/session', TelemedicineController.createVideoSession);
router.get('/video/consultation/:consultationId/active', TelemedicineController.getActiveVideoForConsultation);
router.get('/video/session/:id', TelemedicineController.getVideoSession);
router.patch('/video/session/:id', TelemedicineController.updateVideoSession);
router.post('/video/session/:id/signal', TelemedicineController.postVideoSignal);
router.get('/video/session/:id/signals', TelemedicineController.getVideoSignals);
router.get('/video/session/:id/events', TelemedicineController.streamVideoSignals);

export default router;
