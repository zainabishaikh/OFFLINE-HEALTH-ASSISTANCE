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

// 16. FHIR Resource Mapping Schema
export const FHIRResourceMappingSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  internalResourceId: { type: String, required: true, index: true },
  internalResourceType: { type: String, required: true, index: true },
  fhirResourceId: { type: String, required: true, unique: true, index: true },
  fhirResourceType: { type: String, required: true, index: true },
  fhirJson: { type: mongoose.Schema.Types.Mixed, required: true },
  externalSystem: { type: String, default: 'OFFLINE-HEALTH-SYSTEM' },
  sourceVersion: { type: Number, default: 1 },
  mappingStatus: { type: String, enum: ['mapped', 'pending', 'conflict', 'verified'], default: 'mapped' },
  verificationStatus: { type: String, enum: ['verified', 'provisional', 'unverified'], default: 'verified' },
  deviceId: String,
  createdAt: { type: Date, default: Date.now, index: true },
  updatedAt: { type: Date, default: Date.now }
}, { strict: false });

// 17. FHIR Exchange Log Schema
export const FHIRExchangeLogSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  exchangeId: { type: String, required: true, index: true },
  direction: { type: String, enum: ['outbound', 'inbound'], required: true },
  resourceType: { type: String, required: true },
  resourceId: String,
  destination: String,
  operation: { type: String, required: true }, // read, create, update, batch, transaction, export, import
  status: { type: String, enum: ['success', 'failed', 'queued', 'pending'], default: 'success' },
  responseCode: Number,
  details: mongoose.Schema.Types.Mixed,
  errorMessage: String,
  performedBy: String,
  timestamp: { type: Date, default: Date.now, index: true }
}, { strict: false });

// 18. FHIR Validation Record Schema
export const FHIRValidationRecordSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  resourceType: { type: String, required: true },
  resourceId: { type: String, required: true },
  status: { type: String, enum: ['valid', 'invalid', 'warning'], required: true },
  errorCount: { type: Number, default: 0 },
  warningCount: { type: Number, default: 0 },
  issues: { type: Array, default: [] },
  validatedAt: { type: Date, default: Date.now, index: true },
  validatedBy: String
}, { strict: false });

// 19. FHIR Consent Record Schema
export const FHIRConsentRecordSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  patientId: { type: String, required: true, index: true },
  fhirPatientId: { type: String, required: true },
  consentStatus: { type: String, enum: ['active', 'rejected', 'inactive', 'revoked'], default: 'active' },
  scope: { type: String, default: 'patient-privacy' },
  permittedCategories: { type: [String], default: ['all'] },
  purposeOfSharing: { type: String, default: 'Treatment and Continuity of Care' },
  recipient: { type: String, default: 'All Licensed Healthcare Providers' },
  consentDate: { type: String, required: true },
  expiryDate: String,
  revocationDate: String,
  revokedBy: String,
  notes: String,
  fhirConsentJson: mongoose.Schema.Types.Mixed,
  createdAt: { type: Date, default: Date.now, index: true },
  updatedAt: { type: Date, default: Date.now }
}, { strict: false });

// 20. FHIR Document Schema
export const FHIRDocumentSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  patientId: { type: String, required: true, index: true },
  documentTitle: { type: String, required: true },
  documentType: { type: String, default: 'clinical-summary' },
  mimeType: { type: String, default: 'application/pdf' },
  fileSize: Number,
  fileUrl: String,
  author: String,
  createdDate: String,
  fhirDocRefJson: mongoose.Schema.Types.Mixed,
  createdAt: { type: Date, default: Date.now, index: true }
}, { strict: false });

// 21. FHIR Import Job Schema
export const FHIRImportJobSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  fileName: String,
  totalRecords: { type: Number, default: 0 },
  importedCount: { type: Number, default: 0 },
  duplicateCount: { type: Number, default: 0 },
  failedCount: { type: Number, default: 0 },
  status: { type: String, default: 'completed' },
  results: mongoose.Schema.Types.Mixed,
  importedBy: String,
  createdAt: { type: Date, default: Date.now, index: true }
}, { strict: false });

// 22. FHIR Export Job Schema
export const FHIRExportJobSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  patientId: String,
  exportType: String, // single, bundle, population
  format: { type: String, default: 'FHIR JSON R4' },
  resourceCount: { type: Number, default: 0 },
  exportedBy: String,
  createdAt: { type: Date, default: Date.now, index: true }
}, { strict: false });

// 23. FHIR Server Configuration Schema
export const FHIRServerConfigSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  serverName: { type: String, default: 'HAPI FHIR R4 Public Test Server' },
  baseUrl: { type: String, default: 'https://hapi.fhir.org/baseR4' },
  authType: { type: String, default: 'none' },
  authToken: String,
  timeoutMs: { type: Number, default: 10000 },
  isActive: { type: Boolean, default: true },
  lastPing: String,
  lastStatus: String,
  createdAt: { type: Date, default: Date.now }
}, { strict: false });

// 24. HealthMate Chat Conversation Schema
export const ChatConversationSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  conversationId: { type: String, required: true, index: true },
  userId: { type: String, required: true, index: true },
  title: { type: String, default: 'New Conversation' },
  language: { type: String, default: 'en' },
  contextModule: { type: String, default: 'general' },
  selectedPatientId: String,
  isArchived: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now, index: true },
  updatedAt: { type: Date, default: Date.now }
}, { strict: false });

// 25. HealthMate Chat Message Schema
export const ChatMessageSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  messageId: { type: String, required: true, index: true },
  conversationId: { type: String, required: true, index: true },
  userId: { type: String, required: true, index: true },
  sender: { type: String, enum: ['user', 'assistant', 'system'], default: 'user' },
  content: { type: String, required: true },
  responseMode: { type: String, enum: ['offline_rag', 'online_ai', 'system'], default: 'offline_rag' },
  sourceReferences: [mongoose.Schema.Types.Mixed],
  emergencyFlag: { type: Boolean, default: false },
  contextModule: String,
  patientContext: mongoose.Schema.Types.Mixed,
  feedbackStatus: { type: String, enum: ['helpful', 'not_helpful', null], default: null },
  feedbackComment: String,
  createdAt: { type: Date, default: Date.now, index: true }
}, { strict: false });

// 26. HealthMate Knowledge Document Schema (All 17 Categories)
export const KnowledgeDocumentSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  documentId: { type: String, required: true, index: true },
  title: { type: String, required: true },
  category: { type: String, required: true, index: true },
  language: { type: String, default: 'en', index: true },
  content: { type: String, required: true },
  summary: String,
  keywords: [String],
  source: { type: String, default: 'National Health Mission (NHM)' },
  authority: { type: String, default: 'Ministry of Health and Family Welfare (MoHFW)' },
  publicationDate: String,
  reviewDate: String,
  version: { type: String, default: 'v1.0' },
  approvalStatus: { type: String, enum: ['approved', 'draft', 'archived'], default: 'approved', index: true },
  emergency: { type: Boolean, default: false },
  createdBy: String,
  lastUpdatedBy: String,
  updatedAt: { type: Date, default: Date.now }
}, { strict: false });

// 27. HealthMate Chat Feedback Schema
export const ChatFeedbackSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  messageId: { type: String, required: true, index: true },
  conversationId: { type: String, required: true, index: true },
  userId: { type: String, required: true, index: true },
  rating: { type: String, enum: ['helpful', 'unhelpful'], required: true },
  category: { type: String, enum: ['helpful', 'incorrect', 'missing', 'inappropriate', 'other'], default: 'other' },
  comment: String,
  status: { type: String, default: 'pending' },
  submittedAt: { type: Date, default: Date.now, index: true },
  reviewedBy: String
}, { strict: false });

// 28. HealthMate Chat Usage & Analytics Schema
export const ChatUsageLogSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  userId: String,
  conversationId: String,
  query: String,
  detectedLanguage: String,
  mode: { type: String, default: 'offline' },
  retrievalSuccess: { type: Boolean, default: false },
  sourcesRetrievedCount: { type: Number, default: 0 },
  emergencyDetected: { type: Boolean, default: false },
  responseTimeMs: { type: Number, default: 0 },
  timestamp: { type: Date, default: Date.now, index: true }
}, { strict: false });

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
  // FHIR Interoperability Models
  FHIRResourceMapping: createModelWrapper('FHIRResourceMapping', FHIRResourceMappingSchema, 'fhirResourceMappings'),
  FHIRExchangeLog: createModelWrapper('FHIRExchangeLog', FHIRExchangeLogSchema, 'fhirExchangeLogs'),
  FHIRValidationRecord: createModelWrapper('FHIRValidationRecord', FHIRValidationRecordSchema, 'fhirValidationRecords'),
  FHIRConsentRecord: createModelWrapper('FHIRConsentRecord', FHIRConsentRecordSchema, 'fhirConsentRecords'),
  FHIRDocument: createModelWrapper('FHIRDocument', FHIRDocumentSchema, 'fhirDocuments'),
  FHIRImportJob: createModelWrapper('FHIRImportJob', FHIRImportJobSchema, 'fhirImportJobs'),
  FHIRExportJob: createModelWrapper('FHIRExportJob', FHIRExportJobSchema, 'fhirExportJobs'),
  FHIRServerConfig: createModelWrapper('FHIRServerConfig', FHIRServerConfigSchema, 'fhirServerConfigs'),
  // HealthMate AI Chatbot Models
  ChatConversation: createModelWrapper('ChatConversation', ChatConversationSchema, 'chatConversations'),
  ChatMessage: createModelWrapper('ChatMessage', ChatMessageSchema, 'chatMessages'),
  KnowledgeDocument: createModelWrapper('KnowledgeDocument', KnowledgeDocumentSchema, 'knowledgeDocuments'),
  ChatFeedback: createModelWrapper('ChatFeedback', ChatFeedbackSchema, 'chatFeedback'),
  ChatUsageLog: createModelWrapper('ChatUsageLog', ChatUsageLogSchema, 'chatUsageLogs')
};
