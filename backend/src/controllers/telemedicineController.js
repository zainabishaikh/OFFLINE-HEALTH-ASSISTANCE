import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { ENV } from '../config/environment.js';
import { Models } from '../models/schemas.js';
import Consultation from '../models/Consultation.js';
import ConsultationMessage from '../models/ConsultationMessage.js';
import ConsultationAttachment from '../models/ConsultationAttachment.js';
import ConsultationStatusHistory from '../models/ConsultationStatusHistory.js';
import ConsultationSyncLog from '../models/ConsultationSyncLog.js';
import VideoSession from '../models/VideoSession.js';
import AuditLog from '../models/AuditLog.js';
import Patient from '../models/Patient.js';
import User from '../models/User.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOAD_ROOT = path.resolve(__dirname, '../../uploads/telemedicine');

if (!fs.existsSync(UPLOAD_ROOT)) {
  fs.mkdirSync(UPLOAD_ROOT, { recursive: true });
}

const ALLOWED_MIME_TYPES = {
  'application/pdf': 'pdf',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'audio/webm': 'webm',
  'audio/ogg': 'ogg',
  'audio/mp4': 'm4a',
  'audio/mpeg': 'mp3'
};

const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024; // 10 MB

// In-memory WebRTC signaling store (ephemeral session signals)
const sessionSignals = new Map();
const sseSubscribers = new Map();

function buildIceServers() {
  const servers = [{ urls: ENV.STUN_URL || 'stun:stun.l.google.com:19302' }];
  if (ENV.TURN_URL) {
    const turnConfig = { urls: ENV.TURN_URL };
    if (ENV.TURN_USERNAME) turnConfig.username = ENV.TURN_USERNAME;
    if (ENV.TURN_CREDENTIAL) turnConfig.credential = ENV.TURN_CREDENTIAL;
    servers.push(turnConfig);
  }
  return servers;
}

function canAccessConsultation(user, consultation) {
  if (!user || !consultation) return false;
  if (user.role === 'admin') return true;
  if (consultation.assignedFacilityId && consultation.assignedFacilityId !== user.facilityId) {
    return false;
  }
  if (user.role === 'doctor') {
    return !consultation.assignedDoctorId ||
      consultation.assignedDoctorId === user.id ||
      consultation.assignedFacilityId === user.facilityId;
  }
  // ASHA worker can access consultations they requested or in their facility
  return consultation.requestedBy === user.id || consultation.assignedFacilityId === user.facilityId;
}

async function recordStatusChange({ consultationId, fromStatus, toStatus, user, reason = '' }) {
  await ConsultationStatusHistory.create({
    id: `hist-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    consultationId,
    fromStatus: fromStatus || null,
    toStatus,
    changedBy: user.id,
    changedByName: user.name,
    changedByRole: user.role,
    reason,
    facilityId: user.facilityId,
    timestamp: new Date().toISOString()
  });
}

async function logAudit(entity, entityId, action, user, details) {
  await AuditLog.create({
    id: `aud-tm-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    entity,
    entityId,
    action,
    performedBy: user?.name || 'System',
    role: user?.role || 'system',
    facilityId: user?.facilityId || 'FAC-RAMPUR-PHC',
    timestamp: new Date().toISOString(),
    details
  });
}

function pushSignalEvent(sessionId, event) {
  if (!sessionSignals.has(sessionId)) {
    sessionSignals.set(sessionId, []);
  }
  const list = sessionSignals.get(sessionId);
  list.push(event);
  if (list.length > 200) list.shift();

  const subs = sseSubscribers.get(sessionId);
  if (subs) {
    for (const res of subs) {
      try {
        res.write(`data: ${JSON.stringify(event)}\n\n`);
      } catch {
        // Ignore broken pipe
      }
    }
  }
}

export const TelemedicineController = {
  /**
   * GET /api/telemedicine/dashboard
   */
  async getDashboard(req, res) {
    try {
      const filter = req.user.role === 'admin' ? {} : { assignedFacilityId: req.user.facilityId };
      const [consultations, messages, syncLogs] = await Promise.all([
        Consultation.find(filter),
        ConsultationMessage.find(req.user.role === 'admin' ? {} : { facilityId: req.user.facilityId }),
        ConsultationSyncLog.find(req.user.role === 'admin' ? {} : { facilityId: req.user.facilityId })
      ]);

      const unreadDoctorResponses = messages.filter(
        m => m.senderId !== req.user.id && !m.readAt && m.deliveryStatus !== 'read'
      ).length;

      const stats = {
        total: consultations.length,
        pending: consultations.filter(c => ['submitted', 'awaiting_doctor'].includes(c.status)).length,
        accepted: consultations.filter(c => c.status === 'accepted').length,
        inProgress: consultations.filter(c => c.status === 'in_progress').length,
        responseAvailable: consultations.filter(c => c.status === 'response_available').length,
        completed: consultations.filter(c => c.status === 'completed').length,
        failed: consultations.filter(c => c.status === 'failed_submission').length,
        urgentPriority: consultations.filter(c => c.priority === 'urgent_clinical_review' && c.status !== 'completed').length,
        unreadDoctorResponses,
        failedSyncLogs: syncLogs.filter(s => s.status === 'failed').length
      };

      const sorted = [...consultations].sort(
        (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      );

      res.json({
        success: true,
        stats,
        recentConsultations: sorted.slice(0, 10),
        priorityConsultations: sorted.filter(
          c => c.priority !== 'routine' && !['completed', 'cancelled', 'rejected'].includes(c.status)
        ).slice(0, 10)
      });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  },

  /**
   * GET /api/telemedicine/doctors
   */
  async listDoctors(req, res) {
    try {
      const filter = { role: 'doctor', status: 'active' };
      if (req.user.role !== 'admin') {
        filter.facilityId = req.user.facilityId;
      }
      const doctors = await User.find(filter);
      const facilities = await Models.Facility.find({});
      res.json({
        success: true,
        doctors: doctors.map(d => ({
          id: d.id,
          name: d.name,
          facilityId: d.facilityId,
          village: d.village,
          district: d.district
        })),
        facilities: facilities.map(f => ({
          id: f.id,
          facilityId: f.facilityId,
          name: f.name,
          type: f.type,
          district: f.district
        }))
      });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  },

  /**
   * POST /api/telemedicine/consultations
   */
  async createConsultation(req, res) {
    try {
      const body = req.body || {};
      const { patientId, chiefComplaint, idempotencyKey } = body;

      if (!patientId || !chiefComplaint || !chiefComplaint.trim()) {
        return res.status(400).json({
          success: false,
          error: 'patientId and chiefComplaint are required.'
        });
      }

      // Idempotency check to prevent duplicate submissions on retries/double-clicks
      if (idempotencyKey) {
        const existing = await Consultation.findOne({ idempotencyKey });
        if (existing) {
          return res.status(200).json({
            success: true,
            duplicatePrevented: true,
            consultation: existing,
            message: 'Idempotent request: consultation already exists.'
          });
        }
      }

      // Verify referenced patient exists (or allow facility-scoped reference)
      const patient =
        (await Patient.findById(patientId)) ||
        (await Patient.findOne({ patientId }));

      if (patient && req.user.role !== 'admin' && patient.facilityId && patient.facilityId !== req.user.facilityId) {
        return res.status(403).json({
          success: false,
          error: 'Access denied: patient belongs to another facility.'
        });
      }

      const now = new Date().toISOString();
      const id = body.id || `tm-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const consultationId = body.consultationId || `TM-${new Date().getFullYear()}-${String(Date.now()).slice(-5)}`;
      const initialStatus = body.status === 'draft' ? 'draft' : 'awaiting_doctor';

      const doc = {
        id,
        consultationId,
        patientId: patient ? patient.id : patientId,
        requestedBy: req.user.id,
        requestedByName: req.user.name,
        assignedDoctorId: body.assignedDoctorId || 'usr-doc-1',
        assignedDoctorName: body.assignedDoctorName || 'Dr. Priya Rao',
        assignedFacilityId: body.assignedFacilityId || req.user.facilityId,
        category: body.category || 'general',
        chiefComplaint: chiefComplaint.trim(),
        symptoms: Array.isArray(body.symptoms) ? body.symptoms : (body.symptoms ? [body.symptoms] : []),
        symptomDuration: body.symptomDuration || '',
        medicalHistoryReference: body.medicalHistoryReference || '',
        existingConditions: Array.isArray(body.existingConditions) ? body.existingConditions : [],
        currentObservations: body.currentObservations || {},
        assessmentReferences: Array.isArray(body.assessmentReferences) ? body.assessmentReferences : [],
        maternalReferences: Array.isArray(body.maternalReferences) ? body.maternalReferences : [],
        childReferences: Array.isArray(body.childReferences) ? body.childReferences : [],
        referralReferences: Array.isArray(body.referralReferences) ? body.referralReferences : [],
        priority: body.priority || 'routine',
        warningSignsDetected: Array.isArray(body.warningSignsDetected) ? body.warningSignsDetected : [],
        emergencyEscalationAck: Boolean(body.emergencyEscalationAck),
        preferredDoctorOrFacility: body.preferredDoctorOrFacility || 'Rampur Primary Health Centre',
        requestedConsultationDate: body.requestedConsultationDate || now.slice(0, 10),
        additionalNotes: body.additionalNotes || '',
        status: initialStatus,
        syncStatus: 'synced',
        idempotencyKey: idempotencyKey || `idem-${id}`,
        operationId: body.operationId || `op-${id}`,
        version: body.version || 1,
        deviceId: body.deviceId || 'WEB-CLIENT',
        requestedAt: body.requestedAt || now,
        submittedAt: initialStatus === 'draft' ? null : now,
        createdAt: now,
        updatedAt: now
      };

      const created = await Consultation.create(doc);

      await recordStatusChange({
        consultationId: created.id,
        fromStatus: body.wasOffline ? 'queued_offline' : null,
        toStatus: initialStatus,
        user: req.user,
        reason: body.wasOffline ? 'Synchronized from offline store-and-forward queue' : 'Consultation submitted'
      });

      await logAudit('consultations', created.id, 'CONSULTATION_CREATED', req.user, `Created consultation ${created.consultationId} for patient ${created.patientId}`);

      res.status(201).json({
        success: true,
        consultation: created
      });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  },

  /**
   * GET /api/telemedicine/consultations
   */
  async listConsultations(req, res) {
    try {
      const { status, priority, category, patientId, search, fromDate, toDate, page = 1, limit = 50 } = req.query;
      const filter = req.user.role === 'admin' ? {} : { assignedFacilityId: req.user.facilityId };
      if (status && status !== 'all') filter.status = status;
      if (priority && priority !== 'all') filter.priority = priority;
      if (category && category !== 'all') filter.category = category;
      if (patientId) filter.patientId = patientId;

      let list = await Consultation.find(filter);

      if (search && search.trim()) {
        const q = search.trim().toLowerCase();
        list = list.filter(c =>
          (c.consultationId && c.consultationId.toLowerCase().includes(q)) ||
          (c.patientId && c.patientId.toLowerCase().includes(q)) ||
          (c.chiefComplaint && c.chiefComplaint.toLowerCase().includes(q)) ||
          (c.requestedByName && c.requestedByName.toLowerCase().includes(q))
        );
      }

      if (fromDate) {
        const start = new Date(fromDate);
        list = list.filter(c => new Date(c.createdAt) >= start);
      }
      if (toDate) {
        const end = new Date(toDate);
        end.setHours(23, 59, 59, 999);
        list = list.filter(c => new Date(c.createdAt) <= end);
      }

      list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

      const pageNum = Math.max(1, parseInt(page, 10) || 1);
      const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));
      const total = list.length;
      const paginated = list.slice((pageNum - 1) * limitNum, pageNum * limitNum);

      res.json({
        success: true,
        total,
        page: pageNum,
        limit: limitNum,
        consultations: paginated
      });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  },

  /**
   * GET /api/telemedicine/consultations/:id
   */
  async getConsultationById(req, res) {
    try {
      const { id } = req.params;
      const consultation =
        (await Consultation.findById(id)) ||
        (await Consultation.findOne({ consultationId: id }));

      if (!consultation) {
        return res.status(404).json({ success: false, error: 'Consultation not found' });
      }

      if (!canAccessConsultation(req.user, consultation)) {
        return res.status(403).json({ success: false, error: 'Access denied to this consultation' });
      }

      const [patient, history, attachments, messages, assessments, maternal, child, referrals] = await Promise.all([
        Patient.findById(consultation.patientId).then(p => p || Patient.findOne({ patientId: consultation.patientId })),
        ConsultationStatusHistory.find({ consultationId: consultation.id }),
        ConsultationAttachment.find({ consultationId: consultation.id }),
        ConsultationMessage.find({ consultationId: consultation.id }),
        Models.HealthAssessment.find({ patientId: consultation.patientId }),
        Models.MaternalRecord.find({ patientId: consultation.patientId }),
        Models.ChildRecord.find({ patientId: consultation.patientId }),
        Models.Referral.find({ patientId: consultation.patientId })
      ]);

      history.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
      messages.sort((a, b) => new Date(a.sentAt) - new Date(b.sentAt));

      res.json({
        success: true,
        consultation,
        patient: patient || null,
        statusHistory: history,
        attachments: attachments.map(({ storagePath, ...safe }) => safe),
        messages,
        linkedRecords: {
          assessments: assessments.slice(0, 10),
          maternal,
          child,
          referrals
        }
      });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  },

  /**
   * PUT /api/telemedicine/consultations/:id
   */
  async updateConsultation(req, res) {
    try {
      const { id } = req.params;
      const existing = await Consultation.findById(id);
      if (!existing) {
        return res.status(404).json({ success: false, error: 'Consultation not found' });
      }
      if (!canAccessConsultation(req.user, existing)) {
        return res.status(403).json({ success: false, error: 'Access denied' });
      }

      const updates = { ...req.body };
      delete updates.id;
      delete updates.consultationId;
      delete updates.patientId; // Never detach patient ID
      updates.version = (existing.version || 1) + 1;
      updates.updatedAt = new Date().toISOString();

      const updated = await Consultation.findOneAndUpdate({ id }, { $set: updates }, { new: true });

      if (updates.status && updates.status !== existing.status) {
        await recordStatusChange({
          consultationId: id,
          fromStatus: existing.status,
          toStatus: updates.status,
          user: req.user,
          reason: req.body.statusReason || 'Consultation updated'
        });
      }

      res.json({ success: true, consultation: updated });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  },

  /**
   * PATCH /api/telemedicine/consultations/:id/status
   */
  async updateStatus(req, res) {
    try {
      const { id } = req.params;
      const { status, reason } = req.body;
      const existing = await Consultation.findById(id);
      if (!existing) {
        return res.status(404).json({ success: false, error: 'Consultation not found' });
      }
      if (!canAccessConsultation(req.user, existing)) {
        return res.status(403).json({ success: false, error: 'Access denied' });
      }

      const doctorOnlyStatuses = ['accepted', 'in_progress', 'response_available', 'completed', 'rejected'];
      if (doctorOnlyStatuses.includes(status) && !['doctor', 'admin'].includes(req.user.role)) {
        return res.status(403).json({
          success: false,
          error: 'Only authorized medical professionals can set clinical review statuses.'
        });
      }

      const now = new Date().toISOString();
      const patch = {
        status,
        version: (existing.version || 1) + 1,
        updatedAt: now
      };
      if (status === 'completed') patch.completedAt = now;
      if (status === 'submitted' || status === 'awaiting_doctor') patch.submittedAt = existing.submittedAt || now;

      const updated = await Consultation.findOneAndUpdate({ id }, { $set: patch }, { new: true });
      await recordStatusChange({
        consultationId: id,
        fromStatus: existing.status,
        toStatus: status,
        user: req.user,
        reason: reason || ''
      });
      await logAudit('consultations', id, 'STATUS_CHANGED', req.user, `${existing.status} -> ${status}`);

      res.json({ success: true, consultation: updated });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  },

  /**
   * GET /api/telemedicine/doctor/consultations
   */
  async getDoctorConsultations(req, res) {
    try {
      const filter = req.user.role === 'admin' ? {} : { assignedFacilityId: req.user.facilityId };
      let list = await Consultation.find(filter);

      if (req.user.role === 'doctor') {
        list = list.filter(
          c => (!c.assignedDoctorId || c.assignedDoctorId === req.user.id) && c.status !== 'draft'
        );
      }

      list.sort((a, b) => {
        const priorityWeight = { urgent_clinical_review: 3, priority_review: 2, routine: 1 };
        const diff = (priorityWeight[b.priority] || 1) - (priorityWeight[a.priority] || 1);
        if (diff !== 0) return diff;
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      });

      res.json({
        success: true,
        consultations: list,
        summary: {
          newRequests: list.filter(c => ['submitted', 'awaiting_doctor'].includes(c.status)).length,
          accepted: list.filter(c => c.status === 'accepted').length,
          inProgress: list.filter(c => c.status === 'in_progress').length,
          completed: list.filter(c => c.status === 'completed').length,
          priorityRequests: list.filter(c => c.priority !== 'routine' && c.status !== 'completed').length
        }
      });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  },

  /**
   * POST /api/telemedicine/consultations/:id/accept
   */
  async acceptConsultation(req, res) {
    try {
      const { id } = req.params;
      const existing = await Consultation.findById(id);
      if (!existing) return res.status(404).json({ success: false, error: 'Consultation not found' });
      if (!canAccessConsultation(req.user, existing)) {
        return res.status(403).json({ success: false, error: 'Access denied' });
      }

      const now = new Date().toISOString();
      const updated = await Consultation.findOneAndUpdate(
        { id },
        {
          $set: {
            status: 'accepted',
            assignedDoctorId: req.user.id,
            assignedDoctorName: req.user.name,
            version: (existing.version || 1) + 1,
            updatedAt: now
          }
        },
        { new: true }
      );

      await recordStatusChange({
        consultationId: id,
        fromStatus: existing.status,
        toStatus: 'accepted',
        user: req.user,
        reason: req.body?.reason || 'Accepted by doctor'
      });
      await logAudit('consultations', id, 'DOCTOR_ACCEPTED', req.user, `Accepted by ${req.user.name}`);

      res.json({ success: true, consultation: updated });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  },

  /**
   * POST /api/telemedicine/consultations/:id/reject
   */
  async rejectConsultation(req, res) {
    try {
      const { id } = req.params;
      const { reason, reassignDoctorId, reassignDoctorName } = req.body || {};
      if (!reason || !reason.trim()) {
        return res.status(400).json({ success: false, error: 'A reason is required to reject or reassign.' });
      }

      const existing = await Consultation.findById(id);
      if (!existing) return res.status(404).json({ success: false, error: 'Consultation not found' });
      if (!canAccessConsultation(req.user, existing)) {
        return res.status(403).json({ success: false, error: 'Access denied' });
      }

      const nextStatus = reassignDoctorId ? 'awaiting_doctor' : 'rejected';
      const patch = {
        status: nextStatus,
        rejectionReason: reason.trim(),
        version: (existing.version || 1) + 1,
        updatedAt: new Date().toISOString()
      };
      if (reassignDoctorId) {
        patch.assignedDoctorId = reassignDoctorId;
        patch.assignedDoctorName = reassignDoctorName || 'Reassigned Doctor';
      }

      const updated = await Consultation.findOneAndUpdate({ id }, { $set: patch }, { new: true });
      await recordStatusChange({
        consultationId: id,
        fromStatus: existing.status,
        toStatus: nextStatus,
        user: req.user,
        reason: reason.trim()
      });
      await logAudit('consultations', id, reassignDoctorId ? 'DOCTOR_REASSIGNED' : 'DOCTOR_REJECTED', req.user, reason.trim());

      res.json({ success: true, consultation: updated });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  },

  /**
   * POST /api/telemedicine/consultations/:id/respond
   */
  async respondToConsultation(req, res) {
    try {
      const { id } = req.params;
      const { doctorResponse, followUpRecommendations, recommendedFollowUpDate, requestMoreInfo, status } = req.body || {};
      if (!doctorResponse || !doctorResponse.trim()) {
        return res.status(400).json({ success: false, error: 'Clinical response text is required.' });
      }

      const existing = await Consultation.findById(id);
      if (!existing) return res.status(404).json({ success: false, error: 'Consultation not found' });
      if (!canAccessConsultation(req.user, existing)) {
        return res.status(403).json({ success: false, error: 'Access denied' });
      }

      const now = new Date().toISOString();
      const nextStatus = status || (requestMoreInfo ? 'in_progress' : 'response_available');
      const updated = await Consultation.findOneAndUpdate(
        { id },
        {
          $set: {
            status: nextStatus,
            doctorResponse: doctorResponse.trim(),
            followUpRecommendations: followUpRecommendations || existing.followUpRecommendations || '',
            recommendedFollowUpDate: recommendedFollowUpDate || existing.recommendedFollowUpDate || '',
            assignedDoctorId: req.user.id,
            assignedDoctorName: req.user.name,
            respondedAt: now,
            version: (existing.version || 1) + 1,
            updatedAt: now
          }
        },
        { new: true }
      );

      // Also post an immutable message in the consultation conversation
      const msg = await ConsultationMessage.create({
        id: `msg-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        messageId: `MSG-${Date.now()}`,
        consultationId: id,
        senderId: req.user.id,
        senderName: req.user.name,
        senderRole: req.user.role,
        messageType: 'text',
        content: doctorResponse.trim(),
        sentAt: now,
        deliveryStatus: 'sent',
        isImmutable: true,
        facilityId: existing.assignedFacilityId
      });

      await recordStatusChange({
        consultationId: id,
        fromStatus: existing.status,
        toStatus: nextStatus,
        user: req.user,
        reason: requestMoreInfo ? 'Doctor requested additional information' : 'Doctor clinical response sent'
      });
      await logAudit('consultations', id, 'DOCTOR_RESPONDED', req.user, `Doctor response recorded (${nextStatus})`);

      res.json({ success: true, consultation: updated, message: msg });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  },

  /**
   * POST /api/telemedicine/consultations/:id/complete
   */
  async completeConsultation(req, res) {
    try {
      const { id } = req.params;
      const { doctorResponse, followUpRecommendations, recommendedFollowUpDate } = req.body || {};
      const existing = await Consultation.findById(id);
      if (!existing) return res.status(404).json({ success: false, error: 'Consultation not found' });
      if (!canAccessConsultation(req.user, existing)) {
        return res.status(403).json({ success: false, error: 'Access denied' });
      }

      const now = new Date().toISOString();
      const updated = await Consultation.findOneAndUpdate(
        { id },
        {
          $set: {
            status: 'completed',
            doctorResponse: doctorResponse || existing.doctorResponse || 'Consultation reviewed and completed.',
            followUpRecommendations: followUpRecommendations || existing.followUpRecommendations || '',
            recommendedFollowUpDate: recommendedFollowUpDate || existing.recommendedFollowUpDate || '',
            assignedDoctorId: existing.assignedDoctorId || req.user.id,
            assignedDoctorName: existing.assignedDoctorName || req.user.name,
            respondedAt: existing.respondedAt || now,
            completedAt: now,
            version: (existing.version || 1) + 1,
            updatedAt: now
          }
        },
        { new: true }
      );

      await recordStatusChange({
        consultationId: id,
        fromStatus: existing.status,
        toStatus: 'completed',
        user: req.user,
        reason: 'Consultation completed by doctor'
      });
      await logAudit('consultations', id, 'CONSULTATION_COMPLETED', req.user, `Completed by ${req.user.name}`);

      res.json({ success: true, consultation: updated });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  },

  /**
   * GET /api/telemedicine/consultations/:id/messages
   */
  async getMessages(req, res) {
    try {
      const { id } = req.params;
      const consultation = await Consultation.findById(id);
      if (!consultation) return res.status(404).json({ success: false, error: 'Consultation not found' });
      if (!canAccessConsultation(req.user, consultation)) {
        return res.status(403).json({ success: false, error: 'Access denied' });
      }

      const messages = await ConsultationMessage.find({ consultationId: id });
      messages.sort((a, b) => new Date(a.sentAt) - new Date(b.sentAt));

      // Mark unread messages from other users as read
      const now = new Date().toISOString();
      for (const m of messages) {
        if (m.senderId !== req.user.id && !m.readAt) {
          await ConsultationMessage.updateOne(
            { id: m.id },
            { $set: { deliveryStatus: 'read', readAt: now } }
          );
          m.deliveryStatus = 'read';
          m.readAt = now;
        }
      }

      res.json({ success: true, messages });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  },

  /**
   * POST /api/telemedicine/consultations/:id/messages
   */
  async sendMessage(req, res) {
    try {
      const { id } = req.params;
      const { content, messageType = 'text', attachmentReferences = [], audioDurationSec, idempotencyKey, sentAt } = req.body || {};

      const consultation = await Consultation.findById(id);
      if (!consultation) return res.status(404).json({ success: false, error: 'Consultation not found' });
      if (!canAccessConsultation(req.user, consultation)) {
        return res.status(403).json({ success: false, error: 'Access denied' });
      }

      if (idempotencyKey) {
        const existing = await ConsultationMessage.findOne({ idempotencyKey });
        if (existing) {
          return res.status(200).json({
            success: true,
            duplicatePrevented: true,
            message: existing
          });
        }
      }

      if (messageType === 'text' && (!content || !content.trim())) {
        return res.status(400).json({ success: false, error: 'Message content is required.' });
      }

      const now = new Date().toISOString();
      const msgId = `msg-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const msg = await ConsultationMessage.create({
        id: msgId,
        messageId: req.body.messageId || `MSG-${Date.now()}`,
        consultationId: id,
        senderId: req.user.id,
        senderName: req.user.name,
        senderRole: req.user.role,
        messageType,
        content: content ? content.trim() : '',
        attachmentReferences: Array.isArray(attachmentReferences) ? attachmentReferences : [],
        audioDurationSec: audioDurationSec || null,
        sentAt: sentAt || now,
        deliveryStatus: 'sent',
        isImmutable: true,
        idempotencyKey: idempotencyKey || `idem-${msgId}`,
        facilityId: consultation.assignedFacilityId
      });

      await logAudit('consultationMessages', msg.id, 'MESSAGE_SENT', req.user, `Sent ${messageType} message in consultation ${id}`);

      res.status(201).json({ success: true, message: msg });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  },

  /**
   * POST /api/telemedicine/consultations/:id/attachments
   */
  async uploadAttachment(req, res) {
    try {
      const { id } = req.params;
      const { fileName, mimeType, dataBase64, category = 'medical_report', messageId } = req.body || {};

      const consultation = await Consultation.findById(id);
      if (!consultation) return res.status(404).json({ success: false, error: 'Consultation not found' });
      if (!canAccessConsultation(req.user, consultation)) {
        return res.status(403).json({ success: false, error: 'Access denied' });
      }

      const ext = ALLOWED_MIME_TYPES[mimeType];
      if (!ext) {
        return res.status(400).json({
          success: false,
          error: `Unsupported file type: ${mimeType}. Allowed: PDF, JPEG, PNG, WebM, OGG, MP4, MP3.`
        });
      }

      if (!dataBase64 || typeof dataBase64 !== 'string') {
        return res.status(400).json({ success: false, error: 'File content (dataBase64) is required.' });
      }

      const cleanBase64 = dataBase64.includes(',') ? dataBase64.split(',')[1] : dataBase64;
      const buffer = Buffer.from(cleanBase64, 'base64');

      if (buffer.length === 0 || buffer.length > MAX_ATTACHMENT_BYTES) {
        return res.status(400).json({
          success: false,
          error: `File size must be between 1 byte and ${MAX_ATTACHMENT_BYTES / (1024 * 1024)} MB.`
        });
      }

      const attId = `att-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`;
      const safeDiskName = `${attId}.${ext}`;
      const diskPath = path.join(UPLOAD_ROOT, safeDiskName);
      fs.writeFileSync(diskPath, buffer);

      const checksum = crypto.createHash('sha256').update(buffer).digest('hex');
      const safeFileName = path.basename(fileName || `attachment.${ext}`).replace(/[^a-zA-Z0-9._-]/g, '_');

      const record = await ConsultationAttachment.create({
        id: attId,
        attachmentId: attId,
        consultationId: id,
        messageId: messageId || null,
        patientId: consultation.patientId,
        uploadedBy: req.user.id,
        uploadedByName: req.user.name,
        uploadedByRole: req.user.role,
        fileName: safeFileName,
        mimeType,
        fileSize: buffer.length,
        category,
        storagePath: safeDiskName,
        checksum,
        facilityId: consultation.assignedFacilityId,
        createdAt: new Date().toISOString()
      });

      await logAudit('consultationAttachments', attId, 'ATTACHMENT_UPLOADED', req.user, `Uploaded ${safeFileName} (${mimeType}, ${buffer.length} bytes)`);

      const { storagePath, ...safeRecord } = record;
      res.status(201).json({ success: true, attachment: safeRecord });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  },

  /**
   * GET /api/telemedicine/attachments/:id
   */
  async getAttachment(req, res) {
    try {
      const { id } = req.params;
      const attachment = await ConsultationAttachment.findById(id);
      if (!attachment) {
        return res.status(404).json({ success: false, error: 'Attachment not found' });
      }

      if (req.user.role !== 'admin' && attachment.facilityId !== req.user.facilityId) {
        return res.status(403).json({ success: false, error: 'Access denied to this medical document' });
      }

      const diskPath = path.resolve(UPLOAD_ROOT, path.basename(attachment.storagePath));
      if (!diskPath.startsWith(UPLOAD_ROOT) || !fs.existsSync(diskPath)) {
        return res.status(404).json({ success: false, error: 'Attachment file not found on storage' });
      }

      await logAudit('consultationAttachments', id, 'ATTACHMENT_ACCESSED', req.user, `Downloaded ${attachment.fileName}`);

      res.setHeader('Content-Type', attachment.mimeType);
      res.setHeader('Content-Disposition', `inline; filename="${attachment.fileName}"`);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'private, no-store');
      fs.createReadStream(diskPath).pipe(res);
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  },

  /**
   * POST /api/telemedicine/sync
   */
  async syncStoreAndForward(req, res) {
    try {
      const { operations = [] } = req.body || {};
      if (!Array.isArray(operations)) {
        return res.status(400).json({ success: false, error: 'operations array is required' });
      }

      const applied = [];
      const duplicates = [];
      const conflicts = [];
      const errors = [];
      const now = new Date().toISOString();

      for (const op of operations) {
        const { operationId, idempotencyKey, entity, entityId, operation = 'CREATE', payload, version = 1 } = op;

        if (!entity || !entityId || !idempotencyKey) {
          errors.push({ entityId, error: 'Missing entity, entityId, or idempotencyKey' });
          continue;
        }

        // Duplicate prevention
        const priorLog = await ConsultationSyncLog.findOne({ idempotencyKey, status: 'success' });
        if (priorLog) {
          duplicates.push({ entity, entityId, idempotencyKey, status: 'duplicate_prevented' });
          continue;
        }

        try {
          if (entity === 'telemedicineConsultations' || entity === 'consultations') {
            const existing = await Consultation.findById(entityId);
            if (existing && operation === 'UPDATE' && (existing.version || 1) > version) {
              await ConsultationSyncLog.create({
                id: `slog-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                operationId: operationId || `op-${entityId}`,
                idempotencyKey,
                entity,
                entityId,
                status: 'conflict',
                facilityId: req.user.facilityId,
                performedBy: req.user.id,
                errorMessage: `Server version ${existing.version} > client version ${version}`,
                syncedAt: now
              });
              conflicts.push({ entity, entityId, serverRecord: existing, clientRecord: payload });
              continue;
            }

            const docData = {
              ...payload,
              id: entityId,
              assignedFacilityId: payload.assignedFacilityId || req.user.facilityId,
              requestedBy: payload.requestedBy || req.user.id,
              requestedByName: payload.requestedByName || req.user.name,
              status: payload.status === 'queued_offline' ? 'awaiting_doctor' : (payload.status || 'awaiting_doctor'),
              syncStatus: 'synced',
              idempotencyKey,
              submittedAt: payload.submittedAt || now,
              updatedAt: now
            };

            if (existing) {
              await Consultation.findOneAndUpdate({ id: entityId }, { $set: docData });
            } else {
              await Consultation.create(docData);
              await recordStatusChange({
                consultationId: entityId,
                fromStatus: 'queued_offline',
                toStatus: docData.status,
                user: req.user,
                reason: 'Store-and-forward offline sync confirmed by server'
              });
            }
          } else if (entity === 'telemedicineMessages' || entity === 'consultationMessages') {
            const existingMsg = await ConsultationMessage.findById(entityId);
            if (!existingMsg) {
              await ConsultationMessage.create({
                ...payload,
                id: entityId,
                messageId: payload.messageId || entityId,
                senderId: payload.senderId || req.user.id,
                senderName: payload.senderName || req.user.name,
                senderRole: payload.senderRole || req.user.role,
                deliveryStatus: 'sent',
                isImmutable: true,
                idempotencyKey,
                facilityId: req.user.facilityId
              });
            }
          } else {
            errors.push({ entityId, error: `Unsupported telemedicine sync entity: ${entity}` });
            continue;
          }

          await ConsultationSyncLog.create({
            id: `slog-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            operationId: operationId || `op-${entityId}`,
            idempotencyKey,
            entity,
            entityId,
            status: 'success',
            facilityId: req.user.facilityId,
            performedBy: req.user.id,
            syncedAt: now
          });

          applied.push({ entity, entityId, idempotencyKey, syncedAt: now });
        } catch (err) {
          await ConsultationSyncLog.create({
            id: `slog-err-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            operationId: operationId || `op-${entityId}`,
            idempotencyKey,
            entity,
            entityId,
            status: 'failed',
            errorMessage: err.message,
            facilityId: req.user.facilityId,
            performedBy: req.user.id,
            syncedAt: now
          });
          errors.push({ entity, entityId, error: err.message });
        }
      }

      res.json({
        success: true,
        applied,
        duplicates,
        conflicts,
        errors,
        serverTimestamp: now
      });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  },

  /**
   * GET /api/telemedicine/sync/status
   */
  async getSyncStatus(req, res) {
    try {
      const filter = req.user.role === 'admin' ? {} : { facilityId: req.user.facilityId };
      const logs = await ConsultationSyncLog.find(filter);
      logs.sort((a, b) => new Date(b.syncedAt || 0) - new Date(a.syncedAt || 0));

      res.json({
        success: true,
        summary: {
          totalLogs: logs.length,
          succeeded: logs.filter(l => l.status === 'success').length,
          failed: logs.filter(l => l.status === 'failed').length,
          conflicts: logs.filter(l => l.status === 'conflict').length,
          lastSyncAt: logs[0]?.syncedAt || null
        },
        logs: logs.slice(0, 50)
      });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  },

  /**
   * POST /api/telemedicine/sync/retry
   */
  async retrySync(req, res) {
    try {
      const filter = req.user.role === 'admin' ? { status: 'failed' } : { facilityId: req.user.facilityId, status: 'failed' };
      const failedLogs = await ConsultationSyncLog.find(filter);
      res.json({
        success: true,
        retryableCount: failedLogs.length,
        message: 'Client may re-submit failed operations via POST /api/telemedicine/sync'
      });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  },

  /**
   * POST /api/telemedicine/video/session
   */
  async createVideoSession(req, res) {
    try {
      const { consultationId } = req.body || {};
      if (!consultationId) {
        return res.status(400).json({ success: false, error: 'consultationId is required' });
      }

      const consultation = await Consultation.findById(consultationId);
      if (!consultation) return res.status(404).json({ success: false, error: 'Consultation not found' });
      if (!canAccessConsultation(req.user, consultation)) {
        return res.status(403).json({ success: false, error: 'Access denied' });
      }

      const now = new Date().toISOString();
      const id = `vid-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const session = await VideoSession.create({
        id,
        sessionId: `VID-${Date.now()}`,
        consultationId,
        patientId: consultation.patientId,
        initiatedBy: req.user.id,
        initiatedByName: req.user.name,
        doctorId: consultation.assignedDoctorId || 'usr-doc-1',
        doctorName: consultation.assignedDoctorName || 'Dr. Priya Rao',
        facilityId: consultation.assignedFacilityId,
        status: 'ringing',
        startedAt: now
      });

      await logAudit('videoSessions', id, 'VIDEO_SESSION_STARTED', req.user, `Started WebRTC session for ${consultation.consultationId}`);

      res.status(201).json({
        success: true,
        session,
        iceServers: buildIceServers()
      });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  },

  /**
   * GET /api/telemedicine/video/session/:id
   */
  async getVideoSession(req, res) {
    try {
      const session = await VideoSession.findById(req.params.id);
      if (!session) return res.status(404).json({ success: false, error: 'Video session not found' });
      if (req.user.role !== 'admin' && session.facilityId !== req.user.facilityId) {
        return res.status(403).json({ success: false, error: 'Access denied' });
      }
      res.json({ success: true, session, iceServers: buildIceServers() });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  },

  /**
   * GET /api/telemedicine/video/consultation/:consultationId/active
   */
  async getActiveVideoForConsultation(req, res) {
    try {
      const sessions = await VideoSession.find({ consultationId: req.params.consultationId });
      const active = sessions.find(s => ['ringing', 'active'].includes(s.status)) || null;
      res.json({ success: true, session: active, iceServers: buildIceServers() });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  },

  /**
   * PATCH /api/telemedicine/video/session/:id
   */
  async updateVideoSession(req, res) {
    try {
      const { status, endReason } = req.body || {};
      const existing = await VideoSession.findById(req.params.id);
      if (!existing) return res.status(404).json({ success: false, error: 'Video session not found' });
      if (req.user.role !== 'admin' && existing.facilityId !== req.user.facilityId) {
        return res.status(403).json({ success: false, error: 'Access denied' });
      }

      const now = new Date().toISOString();
      const patch = { status, updatedAt: now };
      if (status === 'active' && !existing.answeredAt) patch.answeredAt = now;
      if (['ended', 'rejected', 'failed'].includes(status)) {
        patch.endedAt = now;
        patch.endReason = endReason || status;
        const startRef = existing.answeredAt || existing.startedAt;
        if (startRef) {
          patch.durationSec = Math.max(0, Math.round((Date.now() - new Date(startRef).getTime()) / 1000));
        }
      }

      const updated = await VideoSession.findOneAndUpdate({ id: existing.id }, { $set: patch }, { new: true });
      pushSignalEvent(existing.id, {
        type: 'session-state',
        status,
        senderId: req.user.id,
        timestamp: now
      });

      res.json({ success: true, session: updated });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  },

  /**
   * POST /api/telemedicine/video/session/:id/signal
   */
  async postVideoSignal(req, res) {
    try {
      const session = await VideoSession.findById(req.params.id);
      if (!session) return res.status(404).json({ success: false, error: 'Video session not found' });
      if (req.user.role !== 'admin' && session.facilityId !== req.user.facilityId) {
        return res.status(403).json({ success: false, error: 'Access denied' });
      }

      const { type, payload } = req.body || {};
      if (!type) return res.status(400).json({ success: false, error: 'Signal type is required' });

      const event = {
        id: `sig-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
        type,
        payload,
        senderId: req.user.id,
        senderName: req.user.name,
        timestamp: new Date().toISOString()
      };

      pushSignalEvent(session.id, event);
      res.json({ success: true, event });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  },

  /**
   * GET /api/telemedicine/video/session/:id/signals
   */
  async getVideoSignals(req, res) {
    try {
      const session = await VideoSession.findById(req.params.id);
      if (!session) return res.status(404).json({ success: false, error: 'Video session not found' });
      if (req.user.role !== 'admin' && session.facilityId !== req.user.facilityId) {
        return res.status(403).json({ success: false, error: 'Access denied' });
      }

      const since = req.query.since ? new Date(req.query.since).getTime() : 0;
      const events = (sessionSignals.get(session.id) || []).filter(
        e => e.senderId !== req.user.id && new Date(e.timestamp).getTime() > since
      );
      res.json({ success: true, events });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  },

  /**
   * GET /api/telemedicine/video/session/:id/events (SSE)
   */
  async streamVideoSignals(req, res) {
    try {
      const session = await VideoSession.findById(req.params.id);
      if (!session) return res.status(404).json({ success: false, error: 'Video session not found' });
      if (req.user.role !== 'admin' && session.facilityId !== req.user.facilityId) {
        return res.status(403).json({ success: false, error: 'Access denied' });
      }

      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      res.flushHeaders?.();

      if (!sseSubscribers.has(session.id)) {
        sseSubscribers.set(session.id, new Set());
      }
      sseSubscribers.get(session.id).add(res);

      req.on('close', () => {
        const subs = sseSubscribers.get(session.id);
        if (subs) subs.delete(res);
      });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  }
};
