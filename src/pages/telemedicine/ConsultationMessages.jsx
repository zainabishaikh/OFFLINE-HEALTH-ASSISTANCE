import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { TelemedicineService } from '../../services/telemedicineService';
import ConversationPanel from '../../components/telemedicine/ConversationPanel';
import { ConsultationStatusBadge } from '../../components/telemedicine/StatusBadge';
import { MessageSquare } from 'lucide-react';

export default function ConsultationMessages() {
  const { currentUser } = useAuth();
  const [consultations, setConsultations] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [detail, setDetail] = useState(null);

  const loadList = async () => {
    const res = await TelemedicineService.getDashboardData(currentUser);
    const list = res.allConsultations || [];
    setConsultations(list);
    if (!selectedId && list.length > 0) {
      setSelectedId(list[0].id);
    }
  };

  useEffect(() => {
    loadList();
  }, [currentUser?.id]);

  useEffect(() => {
    if (selectedId) {
      TelemedicineService.getConsultationDetail(selectedId, currentUser).then(setDetail);
    }
  }, [selectedId, currentUser?.id]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center">
          <MessageSquare className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Consultation Messages</h1>
          <p className="text-sm text-slate-500">Patient-linked text & voice messaging between CHWs and Doctors</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 text-sm font-bold text-slate-900">
            Active Threads ({consultations.length})
          </div>
          <div className="divide-y divide-slate-100 max-h-[560px] overflow-y-auto">
            {consultations.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">No consultations available.</div>
            ) : (
              consultations.map(c => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedId(c.id)}
                  className={`w-full text-left p-4 hover:bg-slate-50 ${selectedId === c.id ? 'bg-teal-50/70 border-l-4 border-teal-600' : ''}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono font-bold text-teal-700">{c.consultationId}</span>
                    <ConsultationStatusBadge status={c.status} />
                  </div>
                  <div className="font-semibold text-sm text-slate-900 mt-1">{c.patientName}</div>
                  <div className="text-xs text-slate-500 truncate">{c.chiefComplaint}</div>
                </button>
              ))
            )}
          </div>
        </div>

        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5">
          {!detail ? (
            <div className="py-16 text-center text-sm text-slate-500">
              Select a consultation thread to view and send messages.
            </div>
          ) : (
            <div className="space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-base font-bold text-slate-900">
                  {detail.patient?.name || detail.consultation.patientId} ({detail.consultation.consultationId})
                </h2>
                <p className="text-xs text-slate-500">{detail.consultation.chiefComplaint}</p>
              </div>
              <ConversationPanel
                consultationId={detail.consultation.id}
                patientId={detail.consultation.patientId}
                messages={detail.messages}
                attachments={detail.attachments}
                user={currentUser}
                onMessageSent={() => TelemedicineService.getConsultationDetail(selectedId, currentUser).then(setDetail)}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
