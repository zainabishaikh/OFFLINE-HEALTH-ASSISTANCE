import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { TelemedicineService } from '../../services/telemedicineService';
import { ConsultationStatusBadge, ConsultationPriorityBadge } from '../../components/telemedicine/StatusBadge';
import { Stethoscope, ShieldAlert, CheckCircle2, XCircle, MessageSquare, Share2, CalendarPlus } from 'lucide-react';

export default function DoctorWorkspace() {
  const { currentUser } = useAuth();
  const [consultations, setConsultations] = useState([]);
  const [selected, setSelected] = useState(null);
  const [detail, setDetail] = useState(null);
  const [responseText, setResponseText] = useState('');
  const [followUpRec, setFollowUpRec] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectBox, setShowRejectBox] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const isDoctorOrAdmin = ['doctor', 'admin'].includes(currentUser?.role);

  const loadQueue = async () => {
    const res = await TelemedicineService.getDashboardData(currentUser);
    const list = (res.allConsultations || []).filter(c => c.status !== 'draft');
    setConsultations(list);
    if (selected) {
      const d = await TelemedicineService.getConsultationDetail(selected.id, currentUser);
      setDetail(d);
    }
  };

  useEffect(() => {
    if (isDoctorOrAdmin) loadQueue();
  }, [currentUser?.id]);

  const openCase = async (c) => {
    setSelected(c);
    setFeedback('');
    setError('');
    setShowRejectBox(false);
    const d = await TelemedicineService.getConsultationDetail(c.id, currentUser);
    setDetail(d);
    setResponseText(d?.consultation?.doctorResponse || '');
    setFollowUpRec(d?.consultation?.followUpRecommendations || '');
  };

  if (!isDoctorOrAdmin) {
    return (
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-8 text-center max-w-xl mx-auto space-y-2">
        <ShieldAlert className="w-10 h-10 text-amber-600 mx-auto" />
        <h2 className="text-lg font-bold text-amber-900">Doctor Workspace Access Restricted</h2>
        <p className="text-sm text-amber-800">
          Only authorized Medical Officers (Doctors) or Administrators can review and submit clinical recommendations.
        </p>
      </div>
    );
  }

  const runAction = async (fn, msg) => {
    setError('');
    setFeedback('');
    try {
      await fn();
      setFeedback(msg);
      await loadQueue();
    } catch (err) {
      setError(err.message || 'Action failed.');
    }
  };

  const counts = {
    newRequests: consultations.filter(c => ['submitted', 'awaiting_doctor'].includes(c.status)).length,
    accepted: consultations.filter(c => c.status === 'accepted').length,
    inProgress: consultations.filter(c => c.status === 'in_progress').length,
    completed: consultations.filter(c => c.status === 'completed').length,
    priority: consultations.filter(c => c.priority !== 'routine' && c.status !== 'completed').length
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-teal-100 text-teal-700 flex items-center justify-center">
          <Stethoscope className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Doctor Consultation Workspace</h1>
          <p className="text-sm text-slate-500">Clinical review queue for {currentUser?.name} • Facility-authorized records only</p>
        </div>
      </div>

      {/* Summary Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          ['New Requests', counts.newRequests, 'bg-indigo-50 text-indigo-800 border-indigo-200'],
          ['Accepted', counts.accepted, 'bg-teal-50 text-teal-800 border-teal-200'],
          ['In Progress', counts.inProgress, 'bg-cyan-50 text-cyan-800 border-cyan-200'],
          ['Completed', counts.completed, 'bg-emerald-50 text-emerald-800 border-emerald-200'],
          ['Priority Cases', counts.priority, 'bg-rose-50 text-rose-800 border-rose-200']
        ].map(([label, val, cls]) => (
          <div key={label} className={`rounded-2xl border p-3.5 ${cls}`}>
            <div className="text-xs font-medium">{label}</div>
            <div className="text-2xl font-bold mt-0.5">{val}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Queue List */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 font-bold text-sm text-slate-900">
            Assigned Queue ({consultations.length})
          </div>
          <div className="divide-y divide-slate-100 max-h-[620px] overflow-y-auto">
            {consultations.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">No consultations awaiting review.</div>
            ) : (
              consultations.map(c => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => openCase(c)}
                  className={`w-full text-left p-4 hover:bg-slate-50 transition ${selected?.id === c.id ? 'bg-teal-50/70 border-l-4 border-teal-600' : ''}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono font-bold text-teal-700">{c.consultationId}</span>
                    <ConsultationPriorityBadge priority={c.priority} />
                  </div>
                  <div className="font-semibold text-sm text-slate-900 mt-1">{c.patientName}</div>
                  <div className="text-xs text-slate-600 line-clamp-1 mt-0.5">{c.chiefComplaint}</div>
                  <div className="mt-2"><ConsultationStatusBadge status={c.status} /></div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Review Panel */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6">
          {!detail ? (
            <div className="h-full flex items-center justify-center text-sm text-slate-500 py-16">
              Select a consultation from the left queue to begin clinical review.
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    {detail.patient?.name || detail.consultation.patientId} — {detail.consultation.consultationId}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Age {detail.patient?.age ?? 'N/A'} • {detail.patient?.gender || 'N/A'} • Requested by {detail.consultation.requestedByName}
                  </p>
                </div>
                <Link
                  to={`/telemedicine/consultations/${detail.consultation.id}`}
                  className="text-xs font-semibold text-teal-700 underline"
                >
                  Full Detail & Messages
                </Link>
              </div>

              {error && <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">{error}</div>}
              {feedback && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">{feedback}</div>}

              <div className="bg-slate-50 rounded-xl p-4 text-sm space-y-1.5">
                <p><strong>Chief Complaint:</strong> {detail.consultation.chiefComplaint}</p>
                <p><strong>Symptoms:</strong> {(detail.consultation.symptoms || []).join(', ') || 'None'}</p>
                <p><strong>Linked Records:</strong> {detail.linkedRecords.assessments.length} assessments, {detail.linkedRecords.maternal.length} maternal, {detail.linkedRecords.child.length} child, {detail.attachments.length} attachments</p>
              </div>

              {/* Quick Triage Actions */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => runAction(() => TelemedicineService.doctorAccept(detail.consultation.id, currentUser), 'Consultation accepted.')}
                  className="px-3 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold flex items-center gap-1"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Accept
                </button>
                <button
                  type="button"
                  onClick={() => setShowRejectBox(!showRejectBox)}
                  className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold flex items-center gap-1"
                >
                  <XCircle className="w-3.5 h-3.5" /> Reject / Reassign
                </button>
                <button
                  type="button"
                  disabled={Boolean(detail.consultation.createdReferralId)}
                  onClick={() => runAction(
                    () => TelemedicineService.createReferralFromConsultation(detail.consultation, {
                      referralFacility: 'Rampur Community Health Centre',
                      urgency: detail.consultation.priority === 'urgent_clinical_review' ? 'emergency' : 'urgent'
                    }, currentUser),
                    'Referral created from consultation.'
                  )}
                  className="px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-semibold flex items-center gap-1 disabled:opacity-50"
                >
                  <Share2 className="w-3.5 h-3.5" /> {detail.consultation.createdReferralId ? 'Referral Created' : 'Create Referral'}
                </button>
              </div>

              {showRejectBox && (
                <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 space-y-2">
                  <input
                    type="text"
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    placeholder="Reason for rejection or reassignment..."
                    className="w-full rounded-lg border border-rose-300 px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => runAction(
                      () => TelemedicineService.doctorReject(detail.consultation.id, { reason: rejectReason }, currentUser),
                      'Consultation rejected.'
                    )}
                    className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold"
                  >
                    Confirm Reject
                  </button>
                </div>
              )}

              {/* Clinical Response Form */}
              <div className="space-y-3 border-t border-slate-100 pt-4">
                <label className="block text-xs font-bold uppercase text-slate-600">Doctor Clinical Assessment & Advice</label>
                <textarea
                  rows={4}
                  value={responseText}
                  onChange={(e) => setResponseText(e.target.value)}
                  placeholder="Enter clinical assessment, medication guidance, or request additional vitals..."
                  className="w-full rounded-xl border border-slate-300 p-3 text-sm"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={followUpRec}
                    onChange={(e) => setFollowUpRec(e.target.value)}
                    placeholder="Follow-up recommendations..."
                    className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                  <input
                    type="date"
                    value={followUpDate}
                    onChange={(e) => setFollowUpDate(e.target.value)}
                    className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => runAction(
                      () => TelemedicineService.doctorRespond(detail.consultation.id, {
                        doctorResponse: responseText,
                        followUpRecommendations: followUpRec,
                        recommendedFollowUpDate: followUpDate,
                        requestMoreInfo: true
                      }, currentUser),
                      'Requested additional information from worker.'
                    )}
                    className="px-3.5 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold flex items-center gap-1.5"
                  >
                    <MessageSquare className="w-3.5 h-3.5" /> Request More Info
                  </button>
                  <button
                    type="button"
                    onClick={() => runAction(
                      () => TelemedicineService.doctorRespond(detail.consultation.id, {
                        doctorResponse: responseText,
                        followUpRecommendations: followUpRec,
                        recommendedFollowUpDate: followUpDate
                      }, currentUser),
                      'Doctor response sent.'
                    )}
                    className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold"
                  >
                    Send Response
                  </button>
                  <button
                    type="button"
                    onClick={() => runAction(
                      () => TelemedicineService.doctorComplete(detail.consultation.id, {
                        doctorResponse: responseText,
                        followUpRecommendations: followUpRec,
                        recommendedFollowUpDate: followUpDate
                      }, currentUser),
                      'Consultation marked completed.'
                    )}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                  >
                    Complete Consultation
                  </button>
                  {followUpDate && (
                    <button
                      type="button"
                      onClick={() => runAction(
                        () => TelemedicineService.scheduleFollowUpFromConsultation(detail.consultation, {
                          scheduledDate: followUpDate,
                          notes: followUpRec
                        }, currentUser),
                        'Follow-up scheduled in Follow-Ups module.'
                      )}
                      className="px-3.5 py-2 rounded-xl bg-blue-50 text-blue-700 border border-blue-200 text-xs font-semibold flex items-center gap-1"
                    >
                      <CalendarPlus className="w-3.5 h-3.5" /> Schedule Follow-Up
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
