import mongoose from 'mongoose';
import { memoryStore, getDatabaseStatus } from '../config/database.js';

/**
 * Mongoose Schema Definitions for All 16 Centralized Collections
 */

// 1. Facility Schema
export const FacilitySchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  facilityId: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true },
  type: { type: String, enum: ['SubCentre', 'PHC', 'CHC', 'DistrictHospital'], default: 'PHC' },
  district: { type: String, required: true },
  state: { type: String, default: 'Karnataka' },
  activeWorkers: [String],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// 2. User Schema
export const UserSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  username: { type: String, required: true, unique: true, index: true },
  passwordHash: { type: String, required: true },
  name: { type: String, required: true },
  role: { type: String, enum: ['admin', 'asha', 'doctor'], default: 'asha' },
  facilityId: { type: String, required: true, index: true },
  village: { type: String, default: 'Rampur Village' },
  district: { type: String, default: 'Mandya District' },
  status: { type: String, enum: ['active', 'suspended', 'revoked'], default: 'active' },
  refreshTokens: [String],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// 3. Patient Schema
export const PatientSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  patientId: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true, index: true },
  age: { type: Number, required: true },
  gender: { type: String, enum: ['female', 'male', 'other'], required: true },
  dateOfBirth: String,
  contactNumber: String,
  emergencyContact: String,
  abhaId: { type: String, index: true },
  aadhaarLast4: String,
  villageHamlet: { type: String, required: true, index: true },
  wardNumber: String,
  houseNumber: String,
  bloodGroup: String,
  riskLevel: { type: String, enum: ['normal', 'moderate', 'high'], default: 'normal', index: true },
  category: { type: String, enum: ['general', 'maternal', 'child', 'chronic'], default: 'general', index: true },
  isPregnant: { type: Boolean, default: false },
  chronicConditions: [String],
  allergies: String,
  consentGiven: { type: Boolean, default: true },
  facilityId: { type: String, required: true, index: true },
  version: { type: Number, default: 1, index: true },
  isDeleted: { type: Boolean, default: false, index: true },
  deletionReason: String,
  deviceId: String,
  createdBy: String,
  updatedBy: String,
  createdAt: { type: Date, default: Date.now, index: true },
  updatedAt: { type: Date, default: Date.now, index: true }
});

// 4. Health Assessment Schema
export const HealthAssessmentSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  patientId: { type: String, required: true, index: true },
  assessmentType: { type: String, default: 'General' },
  assessmentDate: String,
  assessmentTime: String,
  systolicBp: Number,
  diastolicBp: Number,
  repeatBp: { type: Array, default: [] },
  pulse: Number,
  spo2: Number,
  bloodGlucose: Number,
  glucoseContext: String,
  temperature: Number,
  respiratoryRate: Number,
  height: Number,
  weight: Number,
  bmi: Number,
  bmiInterpretation: String,
  muacCm: Number,
  vitalSigns: { type: mongoose.Schema.Types.Mixed, default: {} },
  screeningResponses: { type: mongoose.Schema.Types.Mixed, default: {} },
  calculatedIndicators: { type: mongoose.Schema.Types.Mixed, default: {} },
  warningSigns: [String],
  warningIndicators: [String],
  observations: String,
  notes: String,
  status: { type: String, default: 'completed' }, // completed, partial, requires_follow_up, referred
  riskLevel: { type: String, default: 'normal' },
  referralId: String,
  followUpId: String,
  facilityId: { type: String, index: true },
  assessedBy: String,
  healthcareWorkerId: String,
  location: String,
  auditHistory: { type: Array, default: [] },
  version: { type: Number, default: 1 },
  deviceId: String,
  createdAt: { type: Date, default: Date.now, index: true },
  updatedAt: { type: Date, default: Date.now, index: true }
}, { strict: false });

// 5. Maternal Record Schema
export const MaternalRecordSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  patientId: { type: String, required: true, index: true },
  lmp: String,
  edd: String,
  trimester: Number,
  gravidity: Number,
  parity: Number,
  highRiskFactors: [String],
  status: { type: String, enum: ['active', 'delivered', 'referred', 'closed'], default: 'active' },
  facilityId: { type: String, index: true },
  version: { type: Number, default: 1 },
  deviceId: String,
  createdAt: { type: Date, default: Date.now, index: true },
  updatedAt: { type: Date, default: Date.now }
});

// 6. Antenatal Visit Schema
export const AntenatalVisitSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  patientId: { type: String, required: true, index: true },
  maternalRecordId: { type: String, index: true },
  visitNumber: Number,
  systolicBp: Number,
  diastolicBp: Number,
  weightKg: Number,
  fundalHeightCm: Number,
  fetalHeartRate: Number,
  urineProtein: String,
  hemoglobin: Number,
  warningSigns: { type: mongoose.Schema.Types.Mixed, default: [] },
  facilityId: { type: String, index: true },
  version: { type: Number, default: 1 },
  deviceId: String,
  createdAt: { type: Date, default: Date.now, index: true }
}, { strict: false });

// 7. Child Record Schema
export const ChildRecordSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  patientId: { type: String, required: true, index: true },
  motherId: String,
  birthWeight: Number,
  gestationalAge: Number,
  deliveryType: String,
  facilityId: { type: String, index: true },
  version: { type: Number, default: 1 },
  deviceId: String,
  createdAt: { type: Date, default: Date.now, index: true }
}, { strict: false });

// 8. Growth Record Schema
export const GrowthRecordSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  childId: { type: String, required: true, index: true },
  patientId: { type: String, required: true, index: true },
  ageMonths: Number,
  weightKg: Number,
  heightCm: Number,
  muacCm: Number,
  nutritionGrade: String,
  measuredBy: String,
  facilityId: { type: String, index: true },
  version: { type: Number, default: 1 },
  deviceId: String,
  createdAt: { type: Date, default: Date.now, index: true }
}, { strict: false });

// 9. Immunization Schema
export const ImmunizationSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  childId: { type: String, required: true, index: true },
  patientId: { type: String, required: true, index: true },
  vaccineName: { type: String, required: true },
  doseNumber: Number,
  dueDate: String,
  givenDate: String,
  status: { type: String, enum: ['scheduled', 'administered', 'overdue', 'missed'], default: 'scheduled' },
  administeredBy: String,
  facilityId: { type: String, index: true },
  version: { type: Number, default: 1 },
  deviceId: String,
  createdAt: { type: Date, default: Date.now, index: true },
  updatedAt: { type: Date, default: Date.now }
}, { strict: false });

// 10. Chronic Condition Schema
export const ChronicConditionSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  patientId: { type: String, required: true, index: true },
  conditionName: { type: String, required: true },
  severity: String,
  diagnosedDate: String,
  lastChecked: String,
  medicationAdherence: String,
  facilityId: { type: String, index: true },
  version: { type: Number, default: 1 },
  deviceId: String,
  createdAt: { type: Date, default: Date.now, index: true }
}, { strict: false });

// 11. Referral Schema
export const ReferralSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  patientId: { type: String, required: true, index: true },
  urgency: { type: String, default: 'urgent', index: true },
  status: { type: String, default: 'referred', index: true },
  referralFacility: { type: String, default: 'Community Health Centre' },
  reason: { type: String, default: 'Clinical Referral' },
  referredBy: String,
  doctorFeedback: String,
  facilityId: { type: String, index: true },
  version: { type: Number, default: 1 },
  deviceId: String,
  createdAt: { type: Date, default: Date.now, index: true },
  updatedAt: { type: Date, default: Date.now }
}, { strict: false });

// 12. Follow-Up Schema
export const FollowUpSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  patientId: { type: String, required: true, index: true },
  scheduledDate: { type: String, required: true, index: true },
  visitType: String,
  priority: { type: String, default: 'routine' },
  isCompleted: { type: Boolean, default: false, index: true },
  notes: String,
  completedDate: String,
  facilityId: { type: String, index: true },
  version: { type: Number, default: 1 },
  deviceId: String,
  createdAt: { type: Date, default: Date.now, index: true },
  updatedAt: { type: Date, default: Date.now }
}, { strict: false });

// 13. Knowledge Article Schema
export const KnowledgeArticleSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  category: { type: String, required: true, index: true },
  title: { type: String, required: true },
  language: { type: String, default: 'en', index: true },
  summary: String,
  content: { type: String, required: true },
  authority: String,
  version: String,
  reviewDate: String,
  approvalStatus: { type: String, enum: ['approved', 'draft', 'archived'], default: 'approved' },
  lastUpdated: String
});

// 14. Sync Operation Schema
export const SyncOperationSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  operationId: { type: String, required: true, index: true },
  entity: { type: String, required: true, index: true },
  entityId: { type: String, required: true, index: true },
  operation: { type: String, enum: ['CREATE', 'UPDATE', 'DELETE'], required: true },
  payload: mongoose.Schema.Types.Mixed,
  deviceId: { type: String, index: true },
  facilityId: { type: String, index: true },
  version: Number,
  status: { type: String, enum: ['applied', 'rejected', 'conflict'], default: 'applied' },
  idempotencyKey: { type: String, required: true, unique: true, index: true },
  appliedAt: { type: Date, default: Date.now },
  error: String
});

// 15. Audit Log Schema
export const AuditLogSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  entity: { type: String, required: true, index: true },
  entityId: { type: String, required: true, index: true },
  action: { type: String, required: true, index: true },
  performedBy: String,
  role: String,
  facilityId: String,
  timestamp: { type: Date, default: Date.now, index: true },
  details: String
});

// 16. Telemedicine Consultation Schema
export const ConsultationSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  consultationId: { type: String, required: true, unique: true, index: true },
  patientId: { type: String, required: true, index: true },
  requestedBy: { type: String, required: true, index: true },
  requestedByName: String,
  assignedDoctorId: { type: String, index: true },
  assignedDoctorName: String,
  assignedFacilityId: { type: String, required: true, index: true },
  category: {
    type: String,
    enum: ['general', 'maternal', 'child', 'chronic', 'assessment_review', 'referral', 'other'],
    default: 'general',
    index: true
  },
  chiefComplaint: { type: String, required: true },
  symptoms: { type: [String], default: [] },
  symptomDuration: String,
  medicalHistoryReference: String,
  existingConditions: { type: [String], default: [] },
  currentObservations: { type: mongoose.Schema.Types.Mixed, default: {} },
  assessmentReferences: { type: [String], default: [] },
  maternalReferences: { type: [String], default: [] },
  childReferences: { type: [String], default: [] },
  referralReferences: { type: [String], default: [] },
  priority: {
    type: String,
    enum: ['routine', 'priority_review', 'urgent_clinical_review'],
    default: 'routine',
    index: true
  },
  warningSignsDetected: { type: [String], default: [] },
  emergencyEscalationAck: { type: Boolean, default: false },
  preferredDoctorOrFacility: String,
  requestedConsultationDate: String,
  additionalNotes: String,
  status: {
    type: String,
    enum: [
      'draft',
      'queued_offline',
      'submitted',
      'awaiting_doctor',
      'accepted',
      'in_progress',
      'response_available',
      'completed',
      'cancelled',
      'failed_submission',
      'rejected'
    ],
    default: 'submitted',
    index: true
  },
  doctorResponse: String,
  followUpRecommendations: String,
  recommendedFollowUpDate: String,
  rejectionReason: String,
  createdReferralId: String,
  syncStatus: { type: String, default: 'synced' },
  idempotencyKey: { type: String, index: true },
  operationId: String,
  version: { type: Number, default: 1 },
  deviceId: String,
  requestedAt: { type: Date, default: Date.now, index: true },
  submittedAt: { type: Date, index: true },
  respondedAt: Date,
  completedAt: Date,
  createdAt: { type: Date, default: Date.now, index: true },
  updatedAt: { type: Date, default: Date.now, index: true }
}, { strict: false });

// 17. Consultation Message Schema
export const ConsultationMessageSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  messageId: { type: String, required: true, unique: true, index: true },
  consultationId: { type: String, required: true, index: true },
  senderId: { type: String, required: true, index: true },
  senderName: String,
  senderRole: { type: String, enum: ['asha', 'doctor', 'admin', 'system'], default: 'asha' },
  messageType: { type: String, enum: ['text', 'audio', 'document', 'system'], default: 'text' },
  content: String,
  attachmentReferences: { type: [String], default: [] },
  audioDurationSec: Number,
  sentAt: { type: Date, default: Date.now, index: true },
  deliveryStatus: {
    type: String,
    enum: ['pending_offline', 'sent', 'delivered', 'read', 'failed'],
    default: 'sent'
  },
  readAt: Date,
  isImmutable: { type: Boolean, default: true },
  auditCorrection: { type: mongoose.Schema.Types.Mixed, default: null },
  idempotencyKey: { type: String, index: true },
  facilityId: { type: String, index: true },
  createdAt: { type: Date, default: Date.now, index: true },
  updatedAt: { type: Date, default: Date.now }
});

// 18. Consultation Attachment Schema
export const ConsultationAttachmentSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  attachmentId: { type: String, required: true, unique: true, index: true },
  consultationId: { type: String, required: true, index: true },
  messageId: { type: String, index: true },
  patientId: { type: String, required: true, index: true },
  uploadedBy: { type: String, required: true },
  uploadedByName: String,
  uploadedByRole: String,
  fileName: { type: String, required: true },
  mimeType: { type: String, required: true },
  fileSize: { type: Number, required: true },
  category: {
    type: String,
    enum: ['medical_report', 'lab_result', 'prescription', 'clinical_photo', 'audio_note', 'other'],
    default: 'medical_report'
  },
  storagePath: { type: String, required: true },
  checksum: String,
  facilityId: { type: String, required: true, index: true },
  createdAt: { type: Date, default: Date.now, index: true }
});

// 19. Consultation Status History Schema
export const ConsultationStatusHistorySchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  consultationId: { type: String, required: true, index: true },
  fromStatus: String,
  toStatus: { type: String, required: true },
  changedBy: String,
  changedByName: String,
  changedByRole: String,
  reason: String,
  facilityId: String,
  timestamp: { type: Date, default: Date.now, index: true }
});

// 20. Consultation Sync Log Schema
export const ConsultationSyncLogSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  operationId: { type: String, required: true, index: true },
  idempotencyKey: { type: String, required: true, index: true },
  entity: { type: String, required: true },
  entityId: { type: String, required: true, index: true },
  status: { type: String, enum: ['success', 'failed', 'conflict', 'duplicate_prevented'], required: true },
  retryCount: { type: Number, default: 0 },
  errorMessage: String,
  facilityId: String,
  performedBy: String,
  syncedAt: { type: Date, default: Date.now, index: true }
});

// 21. Video Session Schema
export const VideoSessionSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  sessionId: { type: String, required: true, unique: true, index: true },
  consultationId: { type: String, required: true, index: true },
  patientId: { type: String, required: true, index: true },
  initiatedBy: { type: String, required: true },
  initiatedByName: String,
  doctorId: String,
  doctorName: String,
  facilityId: { type: String, required: true, index: true },
  status: {
    type: String,
    enum: ['ringing', 'active', 'ended', 'rejected', 'failed'],
    default: 'ringing',
    index: true
  },
  startedAt: { type: Date, default: Date.now },
  answeredAt: Date,
  endedAt: Date,
  durationSec: { type: Number, default: 0 },
  endReason: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// 22. Telemedicine Settings Schema
export const TelemedicineSettingsSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  facilityId: { type: String, required: true, index: true },
  autoSyncEnabled: { type: Boolean, default: true },
  maxRetryAttempts: { type: Number, default: 5 },
  allowAudioMessages: { type: Boolean, default: true },
  allowVideoConsultations: { type: Boolean, default: true },
  maxAttachmentSizeMb: { type: Number, default: 10 },
  urgentEscalationThresholdMinutes: { type: Number, default: 30 },
  updatedBy: String,
  updatedAt: { type: Date, default: Date.now }
});

/**
 * Universal Model Wrapper Factory:
 * Delivers identical Mongoose document interface whether backed by Mongoose or embedded store.
 */
function createModelWrapper(name, schema, storeKey) {
  let MongooseModel;
  try {
    MongooseModel = mongoose.model(name, schema);
  } catch {
    MongooseModel = mongoose.models[name];
  }

  return {
    async find(filter = {}) {
      const status = getDatabaseStatus();
      if (!status.isInMemoryFallback && mongoose.connection.readyState === 1) {
        return await MongooseModel.find(filter).lean();
      }

      // In-Memory filtering
      const store = memoryStore[storeKey];
      let results = Array.from(store.values());

      for (const [key, value] of Object.entries(filter)) {
        if (value && typeof value === 'object') {
          if (value.$ne !== undefined) results = results.filter(d => d[key] !== value.$ne);
          if (value.$gt !== undefined) results = results.filter(d => new Date(d[key]) > new Date(value.$gt));
          if (value.$in !== undefined) results = results.filter(d => value.$in.includes(d[key]));
        } else {
          results = results.filter(d => d[key] === value);
        }
      }
      return results;
    },

    async findById(id) {
      return this.findOne({ id });
    },

    async findOne(filter = {}) {
      const list = await this.find(filter);
      return list[0] || null;
    },

    async create(doc) {
      const status = getDatabaseStatus();
      const enriched = {
        ...doc,
        id: doc.id || doc._id || `${storeKey}-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        createdAt: doc.createdAt || new Date().toISOString(),
        updatedAt: doc.updatedAt || new Date().toISOString()
      };

      if (!status.isInMemoryFallback && mongoose.connection.readyState === 1) {
        return await MongooseModel.create(enriched);
      }

      memoryStore[storeKey].set(enriched.id, enriched);
      return enriched;
    },

    async updateOne(filter, update) {
      const doc = await this.findOne(filter);
      if (!doc) return { modifiedCount: 0 };

      const setUpdates = update.$set || update;
      const updated = {
        ...doc,
        ...setUpdates,
        updatedAt: new Date().toISOString()
      };

      const status = getDatabaseStatus();
      if (!status.isInMemoryFallback && mongoose.connection.readyState === 1) {
        return await MongooseModel.updateOne(filter, update);
      }

      memoryStore[storeKey].set(updated.id, updated);
      return { modifiedCount: 1, doc: updated };
    },

    async findOneAndUpdate(filter, update, options = {}) {
      await this.updateOne(filter, update);
      return this.findOne(filter);
    },

    async deleteOne(filter) {
      const doc = await this.findOne(filter);
      if (!doc) return { deletedCount: 0 };

      const status = getDatabaseStatus();
      if (!status.isInMemoryFallback && mongoose.connection.readyState === 1) {
        return await MongooseModel.deleteOne(filter);
      }

      memoryStore[storeKey].delete(doc.id);
      return { deletedCount: 1 };
    },

    async deleteMany(filter = {}) {
      const status = getDatabaseStatus();
      if (!status.isInMemoryFallback && mongoose.connection.readyState === 1) {
        return await MongooseModel.deleteMany(filter);
      }

      const docs = await this.find(filter);
      let count = 0;
      for (const d of docs) {
        memoryStore[storeKey].delete(d.id);
        count++;
      }
      return { deletedCount: count };
    },

    async countDocuments(filter = {}) {
      const docs = await this.find(filter);
      return docs.length;
    }
  };
}

export const Models = {
  Facility: createModelWrapper('Facility', FacilitySchema, 'facilities'),
  User: createModelWrapper('User', UserSchema, 'users'),
  Patient: createModelWrapper('Patient', PatientSchema, 'patients'),
  HealthAssessment: createModelWrapper('HealthAssessment', HealthAssessmentSchema, 'healthAssessments'),
  MaternalRecord: createModelWrapper('MaternalRecord', MaternalRecordSchema, 'maternalRecords'),
  AntenatalVisit: createModelWrapper('AntenatalVisit', AntenatalVisitSchema, 'antenatalVisits'),
  ChildRecord: createModelWrapper('ChildRecord', ChildRecordSchema, 'childRecords'),
  GrowthRecord: createModelWrapper('GrowthRecord', GrowthRecordSchema, 'growthRecords'),
  Immunization: createModelWrapper('Immunization', ImmunizationSchema, 'immunizations'),
  ChronicCondition: createModelWrapper('ChronicCondition', ChronicConditionSchema, 'chronicConditions'),
  Referral: createModelWrapper('Referral', ReferralSchema, 'referrals'),
  FollowUp: createModelWrapper('FollowUp', FollowUpSchema, 'followUps'),
  KnowledgeArticle: createModelWrapper('KnowledgeArticle', KnowledgeArticleSchema, 'knowledgeArticles'),
  SyncOperation: createModelWrapper('SyncOperation', SyncOperationSchema, 'syncOperations'),
  AuditLog: createModelWrapper('AuditLog', AuditLogSchema, 'auditLogs'),
  Consultation: createModelWrapper('Consultation', ConsultationSchema, 'consultations'),
  ConsultationMessage: createModelWrapper('ConsultationMessage', ConsultationMessageSchema, 'consultationMessages'),
  ConsultationAttachment: createModelWrapper('ConsultationAttachment', ConsultationAttachmentSchema, 'consultationAttachments'),
  ConsultationStatusHistory: createModelWrapper('ConsultationStatusHistory', ConsultationStatusHistorySchema, 'consultationStatusHistory'),
  ConsultationSyncLog: createModelWrapper('ConsultationSyncLog', ConsultationSyncLogSchema, 'consultationSyncLogs'),
  VideoSession: createModelWrapper('VideoSession', VideoSessionSchema, 'videoSessions'),
  TelemedicineSettings: createModelWrapper('TelemedicineSettings', TelemedicineSettingsSchema, 'telemedicineSettings')
};
