import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { TelemedicineService } from '../../services/telemedicineService';
import { ConsultationStatusBadge, ConsultationPriorityBadge, SyncStateBadge } from '../../components/telemedicine/StatusBadge';
import ConversationPanel from '../../components/telemedicine/ConversationPanel';
import AttachmentManagerPanel from '../../components/telemedicine/AttachmentManagerPanel';
import VideoConsultationPanel from '../../components/telemedicine/VideoConsultationPanel';
import { ArrowLeft, Printer, FileText, MessageSquare, Paperclip, History, Video, Stethoscope } from 'lucide-react';

export default function ConsultationDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser, isOnline } = useAuth();

  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [error, setError] = useState('');

  const loadDetail = async () => {
    setLoading(true);
    try {
      const res = await TelemedicineService.getConsultationDetail(id, currentUser);
      setDetail(res);
    } catch (err) {
      setError(err.message || 'Failed to load consultation');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetail();
  }, [id, currentUser?.id]);

  if (loading) {
    return <div className="p-8 text-center text-sm text-slate-500">Loading consultation details...</div>;
  }

  if (!detail || !detail.consultation) {
    return (
      <div className="p-8 text-center space-y-3">
        <p className="text-sm text-rose-600">{error || 'Consultation not found.'}</p>
        <button onClick={() => navigate('/telemedicine')} className="text-xs font-semibold text-teal-700 underline">
          Return to Telemedicine Dashboard
        </button>
      </div>
    );
  }

  const { consultation, patient, statusHistory, messages, attachments, linkedRecords } = detail;
  const obs = consultation.currentObservations || {};

  const tabs = [
    { id: 'overview', label: 'Clinical Overview', icon: FileText },
    { id: 'messages', label: `Messages (${messages.length})`, icon: MessageSquare },
    { id: 'attachments', label: `Documents (${attachments.length})`, icon: Paperclip },
    { id: 'history', label: `Status History (${statusHistory.length})`, icon: History },
    { id: 'video', label: 'Live Video (Optional)', icon: Video }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button onClick={() => navigate(-1)} className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1 mb-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Back
          </button>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900">{consultation.consultationId}</h1>
            <ConsultationStatusBadge status={consultation.status} />
            <ConsultationPriorityBadge priority={consultation.priority} />
            <SyncStateBadge syncStatus={consultation.syncStatus} />
          </div>
          <p className="text-sm text-slate-500 mt-0.5">
            Patient: <strong className="text-slate-800">{patient?.name || consultation.patientId}</strong> • Category: {consultation.category}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {['doctor', 'admin'].includes(currentUser?.role) && (
            <button
              type="button"
              onClick={() => navigate('/telemedicine/doctor')}
              className="px-3.5 py-2 rounded-xl bg-teal-50 text-teal-700 border border-teal-200 text-xs font-semibold flex items-center gap-1.5"
            >
              <Stethoscope className="w-4 h-4" /> Open in Doctor Workspace
            </button>
          )}
          <button
            type="button"
            onClick={() => TelemedicineService.exportConsultationPdf(consultation, patient)}
            className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5"
          >
            <Printer className="w-4 h-4" /> Export PDF Report
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        {tabs.map(tab => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
                active ? 'bg-teal-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase text-slate-500">Patient Summary</h3>
                <div className="bg-slate-50 rounded-xl p-4 space-y-1.5 text-sm">
                  <p><strong>Name:</strong> {patient?.name || 'Unknown'}</p>
                  <p><strong>Patient ID:</strong> {patient?.patientId || consultation.patientId}</p>
                  <p><strong>Age / Gender:</strong> {patient?.age ?? 'N/A'} yrs / {patient?.gender || 'N/A'}</p>
                  <p><strong>Village:</strong> {patient?.villageHamlet || 'N/A'}</p>
                  <p><strong>Allergies:</strong> {patient?.allergies || 'None recorded'}</p>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase text-slate-500">Clinical Presentation</h3>
                <div className="bg-slate-50 rounded-xl p-4 space-y-1.5 text-sm">
                  <p><strong>Chief Complaint:</strong> {consultation.chiefComplaint}</p>
                  <p><strong>Symptoms:</strong> {(consultation.symptoms || []).join(', ') || 'None'}</p>
                  <p><strong>Duration:</strong> {consultation.symptomDuration || 'N/A'}</p>
                  <p><strong>Observations:</strong> BP {obs.systolicBp || '-'}/{obs.diastolicBp || '-'}, Pulse {obs.pulse || '-'}, SpO2 {obs.spo2 || '-'}%, Temp {obs.temperature || '-'}°F, Glucose {obs.bloodGlucose || '-'}</p>
                </div>
              </div>
            </div>

            {consultation.doctorResponse && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 space-y-2">
                <h3 className="text-xs font-bold uppercase text-emerald-800">Doctor Assessment & Recommendations</h3>
                <p className="text-sm text-emerald-950 whitespace-pre-wrap">{consultation.doctorResponse}</p>
                {consultation.followUpRecommendations && (
                  <p className="text-xs text-emerald-900">
                    <strong>Follow-Up:</strong> {consultation.followUpRecommendations}
                  </p>
                )}
              </div>
            )}

            {/* Linked Module Records */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase text-slate-500">Linked Patient Health Records</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-xl border border-slate-200 bg-slate-50">
                  <strong className="block text-slate-700">Assessments</strong>
                  <span className="text-slate-500">{linkedRecords.assessments.length} record(s)</span>
                </div>
                <div className="p-3 rounded-xl border border-slate-200 bg-slate-50">
                  <strong className="block text-slate-700">Maternal Records</strong>
                  <span className="text-slate-500">{linkedRecords.maternal.length} record(s)</span>
                </div>
                <div className="p-3 rounded-xl border border-slate-200 bg-slate-50">
                  <strong className="block text-slate-700">Child Records</strong>
                  <span className="text-slate-500">{linkedRecords.child.length} record(s)</span>
                </div>
                <div className="p-3 rounded-xl border border-slate-200 bg-slate-50">
                  <strong className="block text-slate-700">Referrals</strong>
                  <span className="text-slate-500">{linkedRecords.referrals.length} record(s)</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'messages' && (
          <ConversationPanel
            consultationId={consultation.id}
            patientId={consultation.patientId}
            messages={messages}
            attachments={attachments}
            user={currentUser}
            onMessageSent={loadDetail}
          />
        )}

        {activeTab === 'attachments' && (
          <AttachmentManagerPanel
            consultationId={consultation.id}
            patientId={consultation.patientId}
            attachments={attachments}
            user={currentUser}
            onUploaded={loadDetail}
          />
        )}

        {activeTab === 'history' && (
          <div className="space-y-3">
            {statusHistory.length === 0 ? (
              <p className="text-sm text-slate-500">No status transitions recorded yet.</p>
            ) : (
              statusHistory.map(h => (
                <div key={h.id} className="flex items-start gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs">
                  <div className="w-2 h-2 rounded-full bg-teal-600 mt-1.5 flex-shrink-0" />
                  <div className="flex-1">
                    <div className="font-semibold text-slate-900">
                      {h.fromStatus ? `${h.fromStatus.replace(/_/g, ' ')} → ` : ''}{h.toStatus.replace(/_/g, ' ')}
                    </div>
                    <div className="text-slate-600">{h.reason || 'Status updated'}</div>
                    <div className="text-slate-400 mt-0.5">
                      By {h.changedByName} ({h.changedByRole}) • {new Date(h.timestamp).toLocaleString()}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'video' && (
          <VideoConsultationPanel
            consultationId={consultation.id}
            isOnline={isOnline}
            user={currentUser}
          />
        )}
      </div>
    </div>
  );
}
