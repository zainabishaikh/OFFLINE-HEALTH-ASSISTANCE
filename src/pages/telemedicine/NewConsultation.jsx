import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../db/db';
import { TelemedicineService } from '../../services/telemedicineService';
import { ShieldAlert, Save, Send, UserCheck, AlertTriangle, WifiOff, ArrowLeft } from 'lucide-react';

export default function NewConsultation() {
  const { draftId } = useParams();
  const navigate = useNavigate();
  const { currentUser, isOnline } = useAuth();

  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [linkedAssessments, setLinkedAssessments] = useState([]);
  const [linkedMaternal, setLinkedMaternal] = useState([]);
  const [linkedChild, setLinkedChild] = useState([]);
  const [linkedReferrals, setLinkedReferrals] = useState([]);

  const [form, setForm] = useState({
    consultationId: `TM-${new Date().getFullYear()}-${String(Date.now()).slice(-5)}`,
    patientId: '',
    category: 'general',
    chiefComplaint: '',
    symptoms: '',
    symptomDuration: '',
    medicalHistoryReference: '',
    existingConditions: '',
    systolicBp: '',
    diastolicBp: '',
    pulse: '',
    spo2: '',
    bloodGlucose: '',
    temperature: '',
    respiratoryRate: '',
    priority: 'routine',
    preferredDoctorOrFacility: 'Dr. Priya Rao, MBBS — Rampur PHC',
    assignedDoctorId: 'usr-doc-1',
    assignedDoctorName: 'Dr. Priya Rao, MBBS',
    requestedConsultationDate: new Date().toISOString().slice(0, 10),
    additionalNotes: '',
    assessmentReferences: [],
    maternalReferences: [],
    childReferences: [],
    referralReferences: [],
    emergencyEscalationAck: false
  });

  const [escalation, setEscalation] = useState({
    recommendedPriority: 'routine',
    warningSignsDetected: [],
    requiresEmergencyCare: false,
    emergencyInstructions: ''
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    db.patients.toArray().then(list => {
      setPatients(list.filter(p => !p.isDeleted));
    });
    if (draftId) {
      db.telemedicineConsultations.get(draftId).then(draft => {
        if (draft) {
          const obs = draft.currentObservations || {};
          setForm(prev => ({
            ...prev,
            ...draft,
            symptoms: Array.isArray(draft.symptoms) ? draft.symptoms.join(', ') : (draft.symptoms || ''),
            existingConditions: Array.isArray(draft.existingConditions) ? draft.existingConditions.join(', ') : (draft.existingConditions || ''),
            systolicBp: obs.systolicBp || '',
            diastolicBp: obs.diastolicBp || '',
            pulse: obs.pulse || '',
            spo2: obs.spo2 || '',
            bloodGlucose: obs.bloodGlucose || '',
            temperature: obs.temperature || '',
            respiratoryRate: obs.respiratoryRate || ''
          }));
        }
      });
    }
  }, [draftId]);

  useEffect(() => {
    if (!form.patientId) {
      setSelectedPatient(null);
      return;
    }
    const p = patients.find(pt => pt.id === form.patientId || pt.patientId === form.patientId);
    setSelectedPatient(p || null);
    if (p) {
      setForm(prev => ({
        ...prev,
        existingConditions: prev.existingConditions || (p.chronicConditions || []).join(', '),
        medicalHistoryReference: prev.medicalHistoryReference || (p.allergies ? `Allergies: ${p.allergies}` : '')
      }));
      Promise.all([
        db.healthAssessments.where('patientId').equals(p.id).toArray(),
        db.maternalRecords.where('patientId').equals(p.id).toArray(),
        db.childRecords.where('patientId').equals(p.id).toArray(),
        db.referrals.where('patientId').equals(p.id).toArray()
      ]).then(([a, m, c, r]) => {
        setLinkedAssessments(a);
        setLinkedMaternal(m);
        setLinkedChild(c);
        setLinkedReferrals(r);
      });
    }
  }, [form.patientId, patients]);

  // Evaluate clinical escalation rules dynamically
  useEffect(() => {
    const res = TelemedicineService.evaluateClinicalEscalation({
      chiefComplaint: form.chiefComplaint,
      symptoms: form.symptoms.split(',').map(s => s.trim()).filter(Boolean),
      observations: {
        systolicBp: form.systolicBp,
        diastolicBp: form.diastolicBp,
        pulse: form.pulse,
        spo2: form.spo2,
        bloodGlucose: form.bloodGlucose,
        temperature: form.temperature,
        respiratoryRate: form.respiratoryRate
      }
    });
    setEscalation(res);
  }, [
    form.chiefComplaint,
    form.symptoms,
    form.systolicBp,
    form.diastolicBp,
    form.spo2,
    form.bloodGlucose,
    form.temperature,
    form.respiratoryRate
  ]);

  const toggleRef = (field, id) => {
    setForm(prev => {
      const arr = prev[field] || [];
      return {
        ...prev,
        [field]: arr.includes(id) ? arr.filter(x => x !== id) : [...arr, id]
      };
    });
  };

  const handleSubmit = async (saveAsDraft = false) => {
    setError('');
    setSuccessMsg('');

    if (!form.patientId) {
      setError('Please select an existing patient from Patient Management.');
      return;
    }
    if (!form.chiefComplaint.trim()) {
      setError('Chief complaint is required.');
      return;
    }
    if (escalation.requiresEmergencyCare && !saveAsDraft && !form.emergencyEscalationAck) {
      setError('Critical warning signs detected. Please acknowledge the emergency care instruction before submitting.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        symptoms: form.symptoms.split(',').map(s => s.trim()).filter(Boolean),
        existingConditions: form.existingConditions.split(',').map(s => s.trim()).filter(Boolean),
        currentObservations: {
          systolicBp: form.systolicBp ? Number(form.systolicBp) : null,
          diastolicBp: form.diastolicBp ? Number(form.diastolicBp) : null,
          pulse: form.pulse ? Number(form.pulse) : null,
          spo2: form.spo2 ? Number(form.spo2) : null,
          bloodGlucose: form.bloodGlucose ? Number(form.bloodGlucose) : null,
          temperature: form.temperature ? Number(form.temperature) : null,
          respiratoryRate: form.respiratoryRate ? Number(form.respiratoryRate) : null
        }
      };

      let saved;
      if (draftId) {
        saved = await TelemedicineService.updateDraftConsultation(
          draftId,
          { ...payload, status: saveAsDraft ? 'draft' : 'queued_offline', syncStatus: saveAsDraft ? 'local_only' : 'pending' },
          currentUser
        );
        if (!saveAsDraft && isOnline) {
          saved = (await TelemedicineService.submitConsultationToServer(saved, currentUser)) || saved;
        }
      } else {
        saved = await TelemedicineService.createConsultation(payload, currentUser, { saveAsDraft });
      }

      setSuccessMsg(
        saveAsDraft
          ? 'Consultation saved as local draft.'
          : saved.syncStatus === 'synced'
          ? 'Consultation submitted and confirmed by server.'
          : 'Offline mode: Consultation saved in IndexedDB and queued for automatic synchronization.'
      );
      setTimeout(() => navigate(`/telemedicine/consultations/${saved.id}`), 800);
    } catch (err) {
      setError(err.message || 'Failed to save consultation.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1 mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back
          </button>
          <h1 className="text-2xl font-bold text-slate-900">
            {draftId ? 'Edit Consultation Request' : 'New Telemedicine Consultation'}
          </h1>
          <p className="text-sm text-slate-500">
            Linked to existing Patient Management records • Works online and offline
          </p>
        </div>
        {!isOnline && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-100 text-amber-900 text-xs font-semibold">
            <WifiOff className="w-3.5 h-3.5" /> Offline Queue Mode
          </span>
        )}
      </div>

      {/* Emergency Clinical Escalation Banner */}
      {escalation.requiresEmergencyCare && (
        <div className="bg-rose-600 text-white rounded-2xl p-4 shadow-lg space-y-2">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-6 h-6 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-sm">IMMEDIATE EMERGENCY MEDICAL CARE REQUIRED</h3>
              <p className="text-xs text-rose-100 mt-0.5">{escalation.emergencyInstructions}</p>
              <ul className="list-disc list-inside text-xs mt-2 space-y-0.5">
                {escalation.warningSignsDetected.map((w, idx) => <li key={idx}>{w}</li>)}
              </ul>
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs font-semibold bg-rose-700/70 p-2.5 rounded-xl cursor-pointer">
            <input
              type="checkbox"
              checked={form.emergencyEscalationAck}
              onChange={(e) => setForm({ ...form, emergencyEscalationAck: e.target.checked })}
              className="rounded"
            />
            <span>I understand emergency local care / 108 Ambulance must NOT be delayed while waiting for telemedicine.</span>
          </label>
        </div>
      )}

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-xl p-3 text-sm flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl p-3 text-sm">
          {successMsg}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6">
        {/* Patient Selection */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Consultation ID</label>
            <input
              type="text"
              value={form.consultationId}
              readOnly
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-mono text-slate-700"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Select Existing Patient *</label>
            <select
              value={form.patientId}
              onChange={(e) => setForm({ ...form, patientId: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option value="">-- Choose Patient from Registry --</option>
              {patients.map(p => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.patientId}) — {p.age}y / {p.gender}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Auto-filled Patient Summary */}
        {selectedPatient && (
          <div className="bg-teal-50/70 border border-teal-200 rounded-xl p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div><span className="text-slate-500 block">Patient ID</span><strong className="text-slate-900">{selectedPatient.patientId}</strong></div>
            <div><span className="text-slate-500 block">Name</span><strong className="text-slate-900">{selectedPatient.name}</strong></div>
            <div><span className="text-slate-500 block">Age / Gender</span><strong className="text-slate-900">{selectedPatient.age} yrs / {selectedPatient.gender}</strong></div>
            <div><span className="text-slate-500 block">Contact (Authorized)</span><strong className="text-slate-900">{selectedPatient.contactNumber || 'N/A'}</strong></div>
          </div>
        )}

        {/* Category & Priority */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Consultation Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option value="general">General Consultation</option>
              <option value="maternal">Maternal Healthcare</option>
              <option value="child">Child Healthcare</option>
              <option value="chronic">Chronic Disease Follow-Up</option>
              <option value="assessment_review">Health Assessment Review</option>
              <option value="referral">Referral Consultation</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
              Consultation Priority {escalation.recommendedPriority !== 'routine' && `(Suggested: ${escalation.recommendedPriority.replace(/_/g, ' ')})`}
            </label>
            <select
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option value="routine">Routine</option>
              <option value="priority_review">Priority Review</option>
              <option value="urgent_clinical_review">Urgent Clinical Review</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Requested Consultation Date</label>
            <input
              type="date"
              value={form.requestedConsultationDate}
              onChange={(e) => setForm({ ...form, requestedConsultationDate: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        {/* Clinical Details */}
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Chief Complaint *</label>
            <input
              type="text"
              value={form.chiefComplaint}
              onChange={(e) => setForm({ ...form, chiefComplaint: e.target.value })}
              placeholder="e.g., Persistent high blood pressure and severe headache since yesterday"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Symptoms Reported (comma-separated)</label>
              <input
                type="text"
                value={form.symptoms}
                onChange={(e) => setForm({ ...form, symptoms: e.target.value })}
                placeholder="e.g., Headache, Blurred vision, Pedal edema"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Duration of Symptoms</label>
              <input
                type="text"
                value={form.symptomDuration}
                onChange={(e) => setForm({ ...form, symptomDuration: e.target.value })}
                placeholder="e.g., 2 days"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Current Observations */}
        <div>
          <label className="block text-xs font-bold uppercase text-slate-600 mb-2">Current Observations / Vitals</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5">
            {[
              ['systolicBp', 'Sys BP'],
              ['diastolicBp', 'Dia BP'],
              ['pulse', 'Pulse'],
              ['spo2', 'SpO2 %'],
              ['bloodGlucose', 'Glucose'],
              ['temperature', 'Temp °F'],
              ['respiratoryRate', 'Resp Rate']
            ].map(([key, label]) => (
              <div key={key}>
                <label className="block text-[11px] text-slate-500 mb-1">{label}</label>
                <input
                  type="number"
                  step="any"
                  value={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                />
              </div>
            ))}
          </div>
        </div>

        {/* History & Linked Records */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Existing Health Conditions</label>
            <input
              type="text"
              value={form.existingConditions}
              onChange={(e) => setForm({ ...form, existingConditions: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Relevant Medical History / Allergies</label>
            <input
              type="text"
              value={form.medicalHistoryReference}
              onChange={(e) => setForm({ ...form, medicalHistoryReference: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        {selectedPatient && (linkedAssessments.length > 0 || linkedMaternal.length > 0 || linkedChild.length > 0 || linkedReferrals.length > 0) && (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
            <h4 className="text-xs font-bold uppercase text-slate-600">Link Existing Clinical Records (No Duplication)</h4>
            <div className="flex flex-wrap gap-2">
              {linkedAssessments.map(a => (
                <label key={a.id} className="inline-flex items-center gap-1.5 text-xs bg-white border border-slate-200 px-2.5 py-1.5 rounded-lg cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.assessmentReferences.includes(a.id)}
                    onChange={() => toggleRef('assessmentReferences', a.id)}
                  />
                  <span>Assessment ({a.systolicBp}/{a.diastolicBp} mmHg, {new Date(a.createdAt).toLocaleDateString()})</span>
                </label>
              ))}
              {linkedMaternal.map(m => (
                <label key={m.id} className="inline-flex items-center gap-1.5 text-xs bg-white border border-slate-200 px-2.5 py-1.5 rounded-lg cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.maternalReferences.includes(m.id)}
                    onChange={() => toggleRef('maternalReferences', m.id)}
                  />
                  <span>Maternal Record (Trimester {m.trimester}, EDD {m.edd})</span>
                </label>
              ))}
              {linkedChild.map(c => (
                <label key={c.id} className="inline-flex items-center gap-1.5 text-xs bg-white border border-slate-200 px-2.5 py-1.5 rounded-lg cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.childReferences.includes(c.id)}
                    onChange={() => toggleRef('childReferences', c.id)}
                  />
                  <span>Child Record (Birth Wt {c.birthWeight} kg)</span>
                </label>
              ))}
              {linkedReferrals.map(r => (
                <label key={r.id} className="inline-flex items-center gap-1.5 text-xs bg-white border border-slate-200 px-2.5 py-1.5 rounded-lg cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.referralReferences.includes(r.id)}
                    onChange={() => toggleRef('referralReferences', r.id)}
                  />
                  <span>Referral ({r.urgency} — {r.referralFacility})</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Doctor / CHW / Notes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Preferred Doctor / Facility</label>
            <input
              type="text"
              value={form.preferredDoctorOrFacility}
              onChange={(e) => setForm({ ...form, preferredDoctorOrFacility: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Assigned Community Health Worker</label>
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">
              <UserCheck className="w-4 h-4 text-teal-600" />
              <span>{currentUser?.name || 'Sunita Devi'}</span>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Additional Notes</label>
          <textarea
            rows={3}
            value={form.additionalNotes}
            onChange={(e) => setForm({ ...form, additionalNotes: e.target.value })}
            placeholder="Any additional context for the reviewing medical officer..."
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleSubmit(true)}
            className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold flex items-center gap-2 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>Save Draft</span>
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleSubmit(false)}
            className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold flex items-center gap-2 shadow-sm disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            <span>{submitting ? 'Processing...' : isOnline ? 'Submit Consultation' : 'Queue Offline'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
