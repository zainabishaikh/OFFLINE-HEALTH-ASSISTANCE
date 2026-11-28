import { db } from '../db/db';
import { apiClient } from './apiClient';
import { networkService } from './networkService';
import { ClinicalService } from './clinicalService';
import { ReferralService } from './referralService';
import { getOrCreateDeviceId } from '../utils/crypto';

const deviceId = getOrCreateDeviceId();

export const ALLOWED_ATTACHMENT_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'audio/webm',
  'audio/ogg',
  'audio/mp4',
  'audio/mpeg'
];

export const MAX_ATTACHMENT_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

const EMERGENCY_KEYWORDS = [
  'chest pain',
  'unconscious',
  'convulsion',
  'seizure',
  'severe bleeding',
  'vaginal bleeding',
  'postpartum hemorrhage',
  'difficulty breathing',
  'gasping',
  'snakebite',
  'stroke',
  'anaphylaxis'
];

// Prevent duplicate rapid-click submissions
const inFlightKeys = new Set();

function generateId(prefix) {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

async function ensureBackendAuth(user) {
  if (apiClient.accessToken) return true;
  if (!user) return false;
  const usernameMap = {
    asha: 'asha_sunita',
    doctor: 'doctor',
    admin: 'admin'
  };
  const uname = user.username || usernameMap[user.role] || 'asha_sunita';
  const res = await apiClient.login(uname, 'offline123');
  return Boolean(res?.success);
}

export const TelemedicineService = {
  /**
   * Clinically reviewed escalation rules (never replaces emergency care)
   */
  evaluateClinicalEscalation({ chiefComplaint = '', symptoms = [], observations = {} }) {
    const warnings = [];
    const textToScan = `${chiefComplaint} ${Array.isArray(symptoms) ? symptoms.join(' ') : symptoms}`.toLowerCase();

    for (const kw of EMERGENCY_KEYWORDS) {
      if (textToScan.includes(kw)) {
        warnings.push(`Emergency danger sign reported: "${kw}"`);
      }
    }

    const sys = parseFloat(observations.systolicBp);
    const dia = parseFloat(observations.diastolicBp);
    const spo2 = parseFloat(observations.spo2);
    const glu = parseFloat(observations.bloodGlucose);
    const temp = parseFloat(observations.temperature);
    const rr = parseFloat(observations.respiratoryRate);

    if (sys >= 160 || dia >= 100) {
      warnings.push(`Severe Hypertension (${sys}/${dia} mmHg)`);
    } else if (sys >= 140 || dia >= 90) {
      warnings.push(`Elevated Blood Pressure (${sys}/${dia} mmHg)`);
    }

    if (spo2 > 0 && spo2 < 92) {
      warnings.push(`Critical Hypoxia (SpO2 ${spo2}%)`);
    } else if (spo2 > 0 && spo2 < 95) {
      warnings.push(`Low Oxygen Saturation (SpO2 ${spo2}%)`);
    }

    if (glu > 0 && glu < 70) {
      warnings.push(`Critical Hypoglycemia (${glu} mg/dL)`);
    } else if (glu >= 250) {
      warnings.push(`Severe Hyperglycemia (${glu} mg/dL)`);
    }

    if (temp >= 102) {
      warnings.push(`High Fever (${temp}°F)`);
    }

    if (rr >= 30) {
      warnings.push(`Tachypnea (RR ${rr}/min)`);
    }

    const requiresEmergencyCare = warnings.some(w =>
      w.includes('Emergency danger sign') ||
      w.includes('Severe Hypertension') ||
      w.includes('Critical Hypoxia') ||
      w.includes('Critical Hypoglycemia')
    );

    let recommendedPriority = 'routine';
    if (requiresEmergencyCare) {
      recommendedPriority = 'urgent_clinical_review';
    } else if (warnings.length > 0) {
      recommendedPriority = 'priority_review';
    }

    return {
      recommendedPriority,
      warningSignsDetected: warnings,
      requiresEmergencyCare,
      emergencyInstructions: requiresEmergencyCare
        ? 'WARNING: Critical danger signs detected. Do NOT wait for telemedicine response. Arrange immediate emergency transport (108 Ambulance) to the nearest PHC/CHC/FRU.'
        : ''
    };
  },

  /**
   * Dashboard statistics computed from actual IndexedDB + server records
   */
  async getDashboardData(user) {
    // Pull fresh server records if online
    if (navigator.onLine) {
      await this.pullFromServer(user).catch(() => {});
    }

    const [consultations, messages, syncLogs, patients] = await Promise.all([
      db.telemedicineConsultations.toArray(),
      db.telemedicineMessages.toArray(),
      db.telemedicineSyncLogs.toArray(),
      db.patients.toArray()
    ]);

    const patientMap = {};
    patients.forEach(p => {
      if (p.id) patientMap[p.id] = p;
      if (p.patientId) patientMap[p.patientId] = p;
    });

    const enriched = consultations.map(c => {
      const p = patientMap[c.patientId] || {};
      return {
        ...c,
        patientName: p.name || c.patientName || 'Unknown Patient',
        patientAge: p.age ?? c.patientAge,
        patientGender: p.gender || c.patientGender,
        patientCode: p.patientId || c.patientId
      };
    });

    enriched.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

    const unreadDoctorResponses = messages.filter(
      m => m.senderId !== user?.id && m.senderRole === 'doctor' && !m.readAt
    ).length;

    const stats = {
      total: enriched.length,
      pending: enriched.filter(c => ['submitted', 'awaiting_doctor'].includes(c.status)).length,
      accepted: enriched.filter(c => c.status === 'accepted').length,
      inProgress: enriched.filter(c => c.status === 'in_progress').length,
      completed: enriched.filter(c => c.status === 'completed').length,
      queuedOffline: enriched.filter(c => c.status === 'queued_offline' || c.syncStatus === 'pending').length,
      failedSync: enriched.filter(c => c.status === 'failed_submission' || c.syncStatus === 'failed').length,
      unreadDoctorResponses
    };

    const todayStr = new Date().toISOString().slice(0, 10);
    return {
      stats,
      recentConsultations: enriched.slice(0, 8),
      upcomingConsultations: enriched.filter(
        c => c.requestedConsultationDate && c.requestedConsultationDate >= todayStr && !['completed', 'cancelled', 'rejected'].includes(c.status)
      ).slice(0, 8),
      priorityConsultations: enriched.filter(
        c => c.priority !== 'routine' && !['completed', 'cancelled', 'rejected'].includes(c.status)
      ).slice(0, 8),
      allConsultations: enriched,
      syncLogs: syncLogs.slice(-20).reverse()
    };
  },

  /**
   * Create a new consultation (Online or Store-and-Forward Offline)
   */
  async createConsultation(data, user, { saveAsDraft = false } = {}) {
    if (!data.patientId) {
      throw new Error('Please select an existing patient.');
    }
    if (!data.chiefComplaint || !data.chiefComplaint.trim()) {
      throw new Error('Chief complaint is required.');
    }

    const idempotencyKey = data.idempotencyKey || `idem-tm-${data.patientId}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    if (inFlightKeys.has(idempotencyKey)) {
      throw new Error('Submission already in progress. Duplicate request prevented.');
    }

    inFlightKeys.add(idempotencyKey);
    try {
      const now = new Date().toISOString();
      const id = data.id || generateId('tm');
      const isOnlineNow = navigator.onLine && !data.forceOffline;
      const consultationId = data.consultationId || (isOnlineNow ? `TM-${new Date().getFullYear()}-${String(Date.now()).slice(-5)}` : `TM-LOCAL-${String(Date.now()).slice(-6)}`);
      const operationId = generateId('op');

      const escalation = this.evaluateClinicalEscalation({
        chiefComplaint: data.chiefComplaint,
        symptoms: data.symptoms,
        observations: data.currentObservations || {}
      });

      const initialStatus = saveAsDraft ? 'draft' : 'queued_offline';

      const record = {
        id,
        consultationId,
        patientId: data.patientId,
        requestedBy: user?.id || 'usr-asha-1',
        requestedByName: user?.name || 'Community Health Worker',
        assignedDoctorId: data.assignedDoctorId || 'usr-doc-1',
        assignedDoctorName: data.assignedDoctorName || 'Dr. Priya Rao, MBBS',
        assignedFacilityId: data.assignedFacilityId || user?.facilityId || 'FAC-RAMPUR-PHC',
        category: data.category || 'general',
        chiefComplaint: data.chiefComplaint.trim(),
        symptoms: Array.isArray(data.symptoms) ? data.symptoms : (data.symptoms ? data.symptoms.split(',').map(s => s.trim()).filter(Boolean) : []),
        symptomDuration: data.symptomDuration || '',
        medicalHistoryReference: data.medicalHistoryReference || '',
        existingConditions: Array.isArray(data.existingConditions) ? data.existingConditions : [],
        currentObservations: data.currentObservations || {},
        assessmentReferences: Array.isArray(data.assessmentReferences) ? data.assessmentReferences : [],
        maternalReferences: Array.isArray(data.maternalReferences) ? data.maternalReferences : [],
        childReferences: Array.isArray(data.childReferences) ? data.childReferences : [],
        referralReferences: Array.isArray(data.referralReferences) ? data.referralReferences : [],
        priority: data.priority || escalation.recommendedPriority,
        warningSignsDetected: escalation.warningSignsDetected,
        emergencyEscalationAck: Boolean(data.emergencyEscalationAck),
        preferredDoctorOrFacility: data.preferredDoctorOrFacility || 'Rampur Primary Health Centre',
        requestedConsultationDate: data.requestedConsultationDate || now.slice(0, 10),
        additionalNotes: data.additionalNotes || '',
        status: initialStatus,
        syncStatus: saveAsDraft ? 'local_only' : 'pending',
        retryCount: 0,
        lastSyncError: null,
        idempotencyKey,
        operationId,
        version: 1,
        deviceId,
        requestedAt: now,
        submittedAt: null,
        respondedAt: null,
        completedAt: null,
        createdAt: now,
        updatedAt: now
      };

      await db.telemedicineConsultations.add(record);
      await db.telemedicineStatusHistory.add({
        id: generateId('hist'),
        consultationId: id,
        fromStatus: null,
        toStatus: initialStatus,
        changedBy: user?.id || 'local',
        changedByName: user?.name || 'Health Worker',
        changedByRole: user?.role || 'asha',
        reason: saveAsDraft ? 'Saved as local draft' : 'Queued in local store-and-forward engine',
        timestamp: now
      });

      await db.auditLogs.add({
        entity: 'telemedicineConsultations',
        entityId: id,
        action: saveAsDraft ? 'CONSULTATION_DRAFT_SAVED' : 'CONSULTATION_QUEUED',
        performedBy: user?.name || 'Health Worker',
        role: user?.role || 'asha',
        timestamp: now,
        details: `Consultation ${consultationId} for patient ${data.patientId}`
      });

      if (!saveAsDraft && isOnlineNow) {
        // Attempt immediate server submission; only mark submitted when server confirms
        const synced = await this.submitConsultationToServer(record, user);
        return synced || record;
      }

      if (!saveAsDraft) {
        await db.telemedicineSyncLogs.add({
          operationId,
          idempotencyKey,
          entity: 'telemedicineConsultations',
          entityId: id,
          status: 'pending',
          retryCount: 0,
          errorMessage: 'Offline: waiting for network connectivity',
          timestamp: now
        });
      }

      return record;
    } finally {
      inFlightKeys.delete(idempotencyKey);
    }
  },

  /**
   * Edit an unsent draft or queued offline consultation
   */
  async updateDraftConsultation(id, updates, user) {
    const existing = await db.telemedicineConsultations.get(id);
    if (!existing) throw new Error('Consultation not found locally.');
    if (!['draft', 'queued_offline', 'failed_submission'].includes(existing.status)) {
      throw new Error('Only unsent drafts or queued offline consultations can be edited locally.');
    }

    const now = new Date().toISOString();
    const updated = {
      ...existing,
      ...updates,
      id: existing.id,
      consultationId: existing.consultationId,
      version: (existing.version || 1) + 1,
      updatedAt: now
    };
    await db.telemedicineConsultations.put(updated);

    if (updates.status && updates.status !== existing.status) {
      await db.telemedicineStatusHistory.add({
        id: generateId('hist'),
        consultationId: id,
        fromStatus: existing.status,
        toStatus: updates.status,
        changedBy: user?.id,
        changedByName: user?.name,
        changedByRole: user?.role,
        reason: 'Updated local consultation',
        timestamp: now
      });
    }
    return updated;
  },

  /**
   * Submit a consultation to backend and confirm server acknowledgement
   */
  async submitConsultationToServer(record, user) {
    const reachable = await networkService.verifyConnectivity();
    if (!reachable) return null;

    await ensureBackendAuth(user);
    const res = await apiClient.request('/telemedicine/consultations', {
      method: 'POST',
      body: JSON.stringify({
        ...record,
        wasOffline: record.status === 'queued_offline'
      })
    });

    const now = new Date().toISOString();
    if (res.ok && res.data?.success && res.data?.consultation) {
      const serverDoc = res.data.consultation;
      const merged = {
        ...record,
        ...serverDoc,
        syncStatus: 'synced',
        lastSyncedAt: now,
        lastSyncError: null
      };
      await db.telemedicineConsultations.put(merged);
      await db.telemedicineStatusHistory.add({
        id: generateId('hist'),
        consultationId: record.id,
        fromStatus: record.status,
        toStatus: serverDoc.status || 'awaiting_doctor',
        changedBy: user?.id || 'system',
        changedByName: user?.name || 'Sync Engine',
        changedByRole: user?.role || 'asha',
        reason: 'Confirmed by central server',
        timestamp: now
      });
      await db.telemedicineSyncLogs.add({
        operationId: record.operationId || generateId('op'),
        idempotencyKey: record.idempotencyKey,
        entity: 'telemedicineConsultations',
        entityId: record.id,
        status: 'success',
        retryCount: record.retryCount || 0,
        timestamp: now
      });
      return merged;
    } else {
      const errMsg = res.data?.error || res.error || `Server error (${res.status})`;
      const nextRetry = (record.retryCount || 0) + 1;
      await db.telemedicineConsultations.update(record.id, {
        syncStatus: 'failed',
        status: 'failed_submission',
        retryCount: nextRetry,
        lastSyncError: errMsg,
        updatedAt: now
      });
      await db.telemedicineSyncLogs.add({
        operationId: record.operationId || generateId('op'),
        idempotencyKey: record.idempotencyKey,
        entity: 'telemedicineConsultations',
        entityId: record.id,
        status: 'failed',
        retryCount: nextRetry,
        errorMessage: errMsg,
        timestamp: now
      });
      return null;
    }
  },

  /**
   * Synchronize all pending consultations, messages, and attachments with exponential backoff
   */
  async syncPendingOperations(user, { isManual = false } = {}) {
    const reachable = await networkService.verifyConnectivity();
    if (!reachable) {
      return { success: false, reason: 'offline', synced: 0, failed: 0 };
    }

    await ensureBackendAuth(user);
    const now = new Date().toISOString();
    let synced = 0;
    let failed = 0;

    // 1. Sync pending consultations
    const pendingConsultations = await db.telemedicineConsultations
      .where('syncStatus')
      .anyOf(['pending', 'failed'])
      .toArray();

    for (const c of pendingConsultations) {
      if (!isManual && (c.retryCount || 0) >= 5) continue;
      const result = await this.submitConsultationToServer(c, user);
      if (result) synced++;
      else failed++;
    }

    // 2. Sync pending attachments (including audio recordings)
    const pendingAttachments = await db.telemedicineAttachments
      .where('syncStatus')
      .anyOf(['pending', 'failed'])
      .toArray();

    for (const att of pendingAttachments) {
      const res = await apiClient.request(`/telemedicine/consultations/${att.consultationId}/attachments`, {
        method: 'POST',
        body: JSON.stringify({
          fileName: att.fileName,
          mimeType: att.mimeType,
          dataBase64: att.dataBase64,
          category: att.category,
          messageId: att.messageId
        })
      });
      if (res.ok && res.data?.success) {
        await db.telemedicineAttachments.update(att.id, {
          id: res.data.attachment.id,
          attachmentId: res.data.attachment.attachmentId,
          syncStatus: 'synced',
          lastSyncedAt: now
        });
        synced++;
      } else {
        await db.telemedicineAttachments.update(att.id, {
          syncStatus: 'failed',
          lastSyncError: res.data?.error || 'Upload failed'
        });
        failed++;
      }
    }

    // 3. Sync pending messages
    const pendingMessages = await db.telemedicineMessages
      .where('syncStatus')
      .anyOf(['pending', 'failed'])
      .toArray();

    for (const m of pendingMessages) {
      const res = await apiClient.request(`/telemedicine/consultations/${m.consultationId}/messages`, {
        method: 'POST',
        body: JSON.stringify({
          messageId: m.messageId,
          content: m.content,
          messageType: m.messageType,
          attachmentReferences: m.attachmentReferences,
          audioDurationSec: m.audioDurationSec,
          idempotencyKey: m.idempotencyKey,
          sentAt: m.sentAt
        })
      });
      if (res.ok && res.data?.success) {
        await db.telemedicineMessages.update(m.id, {
          deliveryStatus: 'sent',
          syncStatus: 'synced',
          lastSyncedAt: now
        });
        synced++;
      } else {
        await db.telemedicineMessages.update(m.id, {
          deliveryStatus: 'failed',
          syncStatus: 'failed'
        });
        failed++;
      }
    }

    // 4. Pull latest server updates
    await this.pullFromServer(user).catch(() => {});
    localStorage.setItem('offline_health_tm_last_sync', now);

    return { success: failed === 0, synced, failed, timestamp: now };
  },

  /**
   * Pull server-side consultations (e.g., doctor responses) into IndexedDB
   */
  async pullFromServer(user) {
    if (!navigator.onLine) return;
    await ensureBackendAuth(user);
    const res = await apiClient.request('/telemedicine/consultations?limit=100');
    if (res.ok && res.data?.success && Array.isArray(res.data.consultations)) {
      for (const sc of res.data.consultations) {
        const local = await db.telemedicineConsultations.get(sc.id);
        if (!local) {
          await db.telemedicineConsultations.put({ ...sc, syncStatus: 'synced' });
        } else if (local.syncStatus === 'synced' && (sc.version || 1) >= (local.version || 1)) {
          await db.telemedicineConsultations.put({ ...local, ...sc, syncStatus: 'synced' });
        }
      }
    }
  },

  /**
   * Get single consultation with patient, messages, attachments, status history, and linked clinical records
   */
  async getConsultationDetail(id, user) {
    if (navigator.onLine) {
      await ensureBackendAuth(user);
      const res = await apiClient.request(`/telemedicine/consultations/${id}`);
      if (res.ok && res.data?.success) {
        const { consultation, statusHistory = [], attachments = [], messages = [] } = res.data;
        if (consultation) {
          await db.telemedicineConsultations.put({ ...consultation, syncStatus: 'synced' });
        }
        for (const h of statusHistory) {
          await db.telemedicineStatusHistory.put(h);
        }
        for (const m of messages) {
          await db.telemedicineMessages.put({ ...m, syncStatus: 'synced' });
        }
        for (const a of attachments) {
          const existingAtt = await db.telemedicineAttachments.get(a.id);
          await db.telemedicineAttachments.put({
            ...a,
            dataBase64: existingAtt?.dataBase64 || null,
            syncStatus: 'synced'
          });
        }
      }
    }

    const consultation =
      (await db.telemedicineConsultations.get(id)) ||
      (await db.telemedicineConsultations.where('consultationId').equals(id).first());

    if (!consultation) return null;

    const [patient, history, messages, attachments, assessments, maternal, child, referrals] = await Promise.all([
      db.patients.get(consultation.patientId).then(p => p || db.patients.where('patientId').equals(consultation.patientId).first()),
      db.telemedicineStatusHistory.where('consultationId').equals(consultation.id).toArray(),
      db.telemedicineMessages.where('consultationId').equals(consultation.id).toArray(),
      db.telemedicineAttachments.where('consultationId').equals(consultation.id).toArray(),
      db.healthAssessments.where('patientId').equals(consultation.patientId).toArray(),
      db.maternalRecords.where('patientId').equals(consultation.patientId).toArray(),
      db.childRecords.where('patientId').equals(consultation.patientId).toArray(),
      db.referrals.where('patientId').equals(consultation.patientId).toArray()
    ]);

    history.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    messages.sort((a, b) => new Date(a.sentAt) - new Date(b.sentAt));

    return {
      consultation,
      patient: patient || null,
      statusHistory: history,
      messages,
      attachments,
      linkedRecords: { assessments, maternal, child, referrals }
    };
  },

  /**
   * Send immutable text/audio/document message (works offline & online)
   */
  async sendMessage(consultationId, { content, messageType = 'text', attachmentReferences = [], audioDurationSec = null }, user) {
    const now = new Date().toISOString();
    const id = generateId('msg');
    const idempotencyKey = `idem-msg-${consultationId}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    const msgRecord = {
      id,
      messageId: `MSG-${Date.now()}`,
      consultationId,
      senderId: user?.id || 'usr-asha-1',
      senderName: user?.name || 'Health Worker',
      senderRole: user?.role || 'asha',
      messageType,
      content: content || '',
      attachmentReferences,
      audioDurationSec,
      sentAt: now,
      deliveryStatus: 'pending_offline',
      syncStatus: 'pending',
      isImmutable: true,
      idempotencyKey
    };

    await db.telemedicineMessages.add(msgRecord);

    if (navigator.onLine) {
      await ensureBackendAuth(user);
      const res = await apiClient.request(`/telemedicine/consultations/${consultationId}/messages`, {
        method: 'POST',
        body: JSON.stringify(msgRecord)
      });
      if (res.ok && res.data?.success) {
        const confirmed = { ...msgRecord, ...res.data.message, deliveryStatus: 'sent', syncStatus: 'synced' };
        await db.telemedicineMessages.put(confirmed);
        return confirmed;
      }
    }

    return msgRecord;
  },

  /**
   * Save and optionally upload a validated attachment (PDF, JPEG, PNG, Audio)
   */
  async saveAttachment(consultationId, patientId, { fileName, mimeType, dataBase64, fileSize, category = 'medical_report', messageId = null }, user) {
    if (!ALLOWED_ATTACHMENT_TYPES.includes(mimeType)) {
      throw new Error(`Unsupported file type (${mimeType}). Allowed: PDF, JPEG, PNG, and Audio.`);
    }
    if (fileSize > MAX_ATTACHMENT_SIZE_BYTES) {
      throw new Error('File exceeds the 10 MB maximum size limit.');
    }

    const now = new Date().toISOString();
    const id = generateId('att');
    const record = {
      id,
      attachmentId: id,
      consultationId,
      messageId,
      patientId,
      uploadedBy: user?.id || 'usr-asha-1',
      uploadedByName: user?.name || 'Health Worker',
      uploadedByRole: user?.role || 'asha',
      fileName,
      mimeType,
      fileSize,
      category,
      dataBase64,
      syncStatus: 'pending',
      createdAt: now
    };

    await db.telemedicineAttachments.add(record);

    if (navigator.onLine) {
      await ensureBackendAuth(user);
      const res = await apiClient.request(`/telemedicine/consultations/${consultationId}/attachments`, {
        method: 'POST',
        body: JSON.stringify({ fileName, mimeType, dataBase64, category, messageId })
      });
      if (res.ok && res.data?.success) {
        const synced = {
          ...record,
          ...res.data.attachment,
          syncStatus: 'synced'
        };
        await db.telemedicineAttachments.delete(id);
        await db.telemedicineAttachments.put(synced);
        return synced;
      }
    }

    return record;
  },

  /**
   * Fetch protected attachment securely with Bearer token (never public URL)
   */
  async getSecureAttachmentBlobUrl(attachment, user) {
    if (attachment.dataBase64) {
      const res = await fetch(attachment.dataBase64);
      const blob = await res.blob();
      return URL.createObjectURL(blob);
    }

    await ensureBackendAuth(user);
    const token = apiClient.accessToken;
    const response = await fetch(`/api/telemedicine/attachments/${attachment.id}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });
    if (!response.ok) {
      throw new Error('Unauthorized or unavailable attachment.');
    }
    const blob = await response.blob();
    return URL.createObjectURL(blob);
  },

  /**
   * Doctor Workspace Actions (RBAC protected)
   */
  async doctorAccept(id, user) {
    if (!['doctor', 'admin'].includes(user?.role)) {
      throw new Error('Only qualified doctors can accept consultations.');
    }
    const now = new Date().toISOString();
    if (navigator.onLine) {
      await ensureBackendAuth(user);
      const res = await apiClient.request(`/telemedicine/consultations/${id}/accept`, { method: 'POST', body: JSON.stringify({}) });
      if (res.ok && res.data?.consultation) {
        await db.telemedicineConsultations.put({ ...res.data.consultation, syncStatus: 'synced' });
        return res.data.consultation;
      }
    }
    await db.telemedicineConsultations.update(id, {
      status: 'accepted',
      assignedDoctorId: user.id,
      assignedDoctorName: user.name,
      updatedAt: now
    });
    return db.telemedicineConsultations.get(id);
  },

  async doctorReject(id, { reason, reassignDoctorId, reassignDoctorName }, user) {
    if (!['doctor', 'admin'].includes(user?.role)) {
      throw new Error('Only qualified doctors can reject or reassign consultations.');
    }
    if (!reason || !reason.trim()) throw new Error('Reason is required.');
    if (navigator.onLine) {
      await ensureBackendAuth(user);
      const res = await apiClient.request(`/telemedicine/consultations/${id}/reject`, {
        method: 'POST',
        body: JSON.stringify({ reason, reassignDoctorId, reassignDoctorName })
      });
      if (res.ok && res.data?.consultation) {
        await db.telemedicineConsultations.put({ ...res.data.consultation, syncStatus: 'synced' });
        return res.data.consultation;
      }
    }
    const nextStatus = reassignDoctorId ? 'awaiting_doctor' : 'rejected';
    await db.telemedicineConsultations.update(id, {
      status: nextStatus,
      rejectionReason: reason.trim(),
      updatedAt: new Date().toISOString()
    });
    return db.telemedicineConsultations.get(id);
  },

  async doctorRespond(id, { doctorResponse, followUpRecommendations, recommendedFollowUpDate, requestMoreInfo }, user) {
    if (!['doctor', 'admin'].includes(user?.role)) {
      throw new Error('Only qualified medical professionals can submit clinical responses.');
    }
    if (!doctorResponse || !doctorResponse.trim()) {
      throw new Error('Clinical response is required.');
    }
    const now = new Date().toISOString();
    if (navigator.onLine) {
      await ensureBackendAuth(user);
      const res = await apiClient.request(`/telemedicine/consultations/${id}/respond`, {
        method: 'POST',
        body: JSON.stringify({ doctorResponse, followUpRecommendations, recommendedFollowUpDate, requestMoreInfo })
      });
      if (res.ok && res.data?.consultation) {
        await db.telemedicineConsultations.put({ ...res.data.consultation, syncStatus: 'synced' });
        if (res.data.message) {
          await db.telemedicineMessages.put({ ...res.data.message, syncStatus: 'synced' });
        }
        return res.data.consultation;
      }
    }
    const nextStatus = requestMoreInfo ? 'in_progress' : 'response_available';
    await db.telemedicineConsultations.update(id, {
      status: nextStatus,
      doctorResponse: doctorResponse.trim(),
      followUpRecommendations: followUpRecommendations || '',
      recommendedFollowUpDate: recommendedFollowUpDate || '',
      respondedAt: now,
      updatedAt: now
    });
    return db.telemedicineConsultations.get(id);
  },

  async doctorComplete(id, { doctorResponse, followUpRecommendations, recommendedFollowUpDate }, user) {
    if (!['doctor', 'admin'].includes(user?.role)) {
      throw new Error('Only qualified doctors can complete consultations.');
    }
    const now = new Date().toISOString();
    if (navigator.onLine) {
      await ensureBackendAuth(user);
      const res = await apiClient.request(`/telemedicine/consultations/${id}/complete`, {
        method: 'POST',
        body: JSON.stringify({ doctorResponse, followUpRecommendations, recommendedFollowUpDate })
      });
      if (res.ok && res.data?.consultation) {
        await db.telemedicineConsultations.put({ ...res.data.consultation, syncStatus: 'synced' });
        return res.data.consultation;
      }
    }
    await db.telemedicineConsultations.update(id, {
      status: 'completed',
      doctorResponse: doctorResponse || 'Consultation completed.',
      followUpRecommendations: followUpRecommendations || '',
      recommendedFollowUpDate: recommendedFollowUpDate || '',
      completedAt: now,
      updatedAt: now
    });
    return db.telemedicineConsultations.get(id);
  },

  /**
   * Integration: Create Referral or Follow-up from Doctor-Reviewed Consultation
   */
  async createReferralFromConsultation(consultation, { referralFacility, urgency = 'urgent', reason }, user) {
    if (!['doctor', 'admin'].includes(user?.role)) {
      throw new Error('Only authorized doctors can escalate a consultation into a referral.');
    }
    if (consultation.createdReferralId) {
      throw new Error('A referral has already been created for this consultation (duplicate prevented).');
    }
    const ref = await ReferralService.createReferral({
      patientId: consultation.patientId,
      urgency,
      referralFacility,
      reason: reason || consultation.chiefComplaint,
      provisionalDiagnosis: consultation.doctorResponse || '',
      doctorFeedback: consultation.doctorResponse || ''
    }, user);

    await db.telemedicineConsultations.update(consultation.id, {
      createdReferralId: ref.id,
      referralReferences: [...(consultation.referralReferences || []), ref.id],
      updatedAt: new Date().toISOString()
    });
    return ref;
  },

  async scheduleFollowUpFromConsultation(consultation, { scheduledDate, visitType, notes }, user) {
    return ClinicalService.scheduleFollowUp({
      patientId: consultation.patientId,
      scheduledDate: scheduledDate || consultation.recommendedFollowUpDate || new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10),
      visitType: visitType || 'Post-Telemedicine Follow-up',
      priority: consultation.priority === 'urgent_clinical_review' ? 'urgent' : 'routine',
      notes: notes || consultation.followUpRecommendations || ''
    }, user);
  },

  /**
   * Generate printable PDF Consultation Summary Report
   */
  exportConsultationPdf(consultation, patient) {
    const win = window.open('', '_blank', 'width=850,height=950');
    if (!win) {
      throw new Error('Popup blocked. Please allow popups to print or save as PDF.');
    }
    const obs = consultation.currentObservations || {};
    const html = `<!DOCTYPE html>
<html>
<head>
  <title>Telemedicine Consultation Report - ${consultation.consultationId}</title>
  <style>
    body { font-family: Arial, sans-serif; color: #1e293b; padding: 32px; line-height: 1.5; }
    .header { border-bottom: 3px solid #0f766e; padding-bottom: 12px; margin-bottom: 20px; display: flex; justify-content: space-between; }
    .title { font-size: 20px; font-weight: bold; color: #0f766e; }
    .meta { font-size: 12px; color: #475569; }
    .section { margin-bottom: 18px; border: 1px solid #cbd5e1; border-radius: 8px; padding: 14px; }
    .section h3 { margin: 0 0 8px 0; font-size: 13px; text-transform: uppercase; color: #0f766e; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; font-size: 13px; }
    .badge { display: inline-block; padding: 2px 8px; border-radius: 12px; font-size: 11px; font-weight: bold; background: #ccfbf1; color: #115e59; }
    @media print { .no-print { display: none; } }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="title">OFFLINE HEALTH — TELEMEDICINE SUMMARY</div>
      <div class="meta">Store-and-Forward Clinical Consultation Report</div>
    </div>
    <div style="text-align:right">
      <div><strong>${consultation.consultationId}</strong></div>
      <div class="badge">${(consultation.status || '').toUpperCase().replace(/_/g, ' ')}</div>
    </div>
  </div>
  <div class="section">
    <h3>Patient & Request Information</h3>
    <div class="grid">
      <div><strong>Patient Name:</strong> ${patient?.name || 'N/A'}</div>
      <div><strong>Patient ID:</strong> ${patient?.patientId || consultation.patientId}</div>
      <div><strong>Age / Gender:</strong> ${patient?.age ?? 'N/A'} yrs / ${patient?.gender || 'N/A'}</div>
      <div><strong>Category:</strong> ${consultation.category}</div>
      <div><strong>Requested By:</strong> ${consultation.requestedByName || 'ASHA Worker'}</div>
      <div><strong>Assigned Doctor:</strong> ${consultation.assignedDoctorName || 'Medical Officer'}</div>
      <div><strong>Priority:</strong> ${consultation.priority}</div>
      <div><strong>Requested Date:</strong> ${consultation.requestedAt ? new Date(consultation.requestedAt).toLocaleString() : 'N/A'}</div>
    </div>
  </div>
  <div class="section">
    <h3>Clinical Presentation & Observations</h3>
    <p><strong>Chief Complaint:</strong> ${consultation.chiefComplaint}</p>
    <p><strong>Symptoms:</strong> ${(consultation.symptoms || []).join(', ') || 'None recorded'} (Duration: ${consultation.symptomDuration || 'N/A'})</p>
    <p><strong>Observations:</strong> BP: ${obs.systolicBp || '-'}/${obs.diastolicBp || '-'} mmHg | Pulse: ${obs.pulse || '-'} bpm | SpO2: ${obs.spo2 || '-'}% | Temp: ${obs.temperature || '-'}°F | Glucose: ${obs.bloodGlucose || '-'} mg/dL</p>
    ${consultation.additionalNotes ? `<p><strong>Notes:</strong> ${consultation.additionalNotes}</p>` : ''}
  </div>
  <div class="section">
    <h3>Doctor Assessment & Follow-Up</h3>
    <p><strong>Medical Response:</strong> ${consultation.doctorResponse || 'Pending doctor review'}</p>
    <p><strong>Follow-Up Recommendations:</strong> ${consultation.followUpRecommendations || 'None recorded'}</p>
    <div class="grid">
      <div><strong>Submitted At:</strong> ${consultation.submittedAt ? new Date(consultation.submittedAt).toLocaleString() : 'Local Queue'}</div>
      <div><strong>Responded At:</strong> ${consultation.respondedAt ? new Date(consultation.respondedAt).toLocaleString() : 'Pending'}</div>
      <div><strong>Completed At:</strong> ${consultation.completedAt ? new Date(consultation.completedAt).toLocaleString() : 'Pending'}</div>
    </div>
  </div>
  <div class="no-print" style="margin-top:20px;text-align:right">
    <button onclick="window.print()" style="padding:10px 18px;background:#0f766e;color:white;border:none;border-radius:8px;cursor:pointer;font-weight:bold;">Print / Save as PDF</button>
  </div>
</body>
</html>`;
    win.document.open();
    win.document.write(html);
    win.document.close();
  },

  /**
   * Auto-sync listener initialization with exponential backoff
   */
  initAutoSync(getUser) {
    let retryTimer = null;
    const runSync = async (attempt = 0) => {
      const user = getUser();
      const res = await this.syncPendingOperations(user).catch(() => ({ success: false }));
      if (!res.success && res.reason !== 'offline' && attempt < 4) {
        const delay = Math.min(32000, 2000 * Math.pow(2, attempt));
        retryTimer = setTimeout(() => runSync(attempt + 1), delay);
      }
    };

    const unsub = networkService.addListener(({ isOnline }) => {
      if (isOnline) {
        clearTimeout(retryTimer);
        runSync(0);
      }
    });

    return () => {
      clearTimeout(retryTimer);
      unsub();
    };
  }
};
