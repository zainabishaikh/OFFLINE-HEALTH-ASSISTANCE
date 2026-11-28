import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../db/db';
import { TelemedicineService } from '../../services/telemedicineService';
import AttachmentManagerPanel from '../../components/telemedicine/AttachmentManagerPanel';
import { FolderLock } from 'lucide-react';

export default function MedicalDocumentSharing() {
  const { currentUser } = useAuth();
  const [consultations, setConsultations] = useState([]);
  const [selectedConsultation, setSelectedConsultation] = useState(null);
  const [attachments, setAttachments] = useState([]);

  const loadData = async () => {
    const [cons, atts] = await Promise.all([
      db.telemedicineConsultations.toArray(),
      db.telemedicineAttachments.toArray()
    ]);
    cons.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    setConsultations(cons);
    if (!selectedConsultation && cons.length > 0) {
      setSelectedConsultation(cons[0]);
    }
    setAttachments(atts);
  };

  useEffect(() => {
    loadData();
  }, [currentUser?.id]);

  const currentAttachments = selectedConsultation
    ? attachments.filter(a => a.consultationId === selectedConsultation.id)
    : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center">
          <FolderLock className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Medical Document Sharing</h1>
          <p className="text-sm text-slate-500">Encrypted-in-transit, role-authorized PDF, JPEG, and PNG clinical attachments</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <div>
          <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Select Consultation</label>
          <select
            value={selectedConsultation?.id || ''}
            onChange={(e) => setSelectedConsultation(consultations.find(c => c.id === e.target.value) || null)}
            className="w-full max-w-xl rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
          >
            {consultations.length === 0 ? (
              <option value="">No consultations available</option>
            ) : (
              consultations.map(c => (
                <option key={c.id} value={c.id}>
                  {c.consultationId} — {c.chiefComplaint}
                </option>
              ))
            )}
          </select>
        </div>

        {selectedConsultation ? (
          <AttachmentManagerPanel
            consultationId={selectedConsultation.id}
            patientId={selectedConsultation.patientId}
            attachments={currentAttachments}
            user={currentUser}
            onUploaded={loadData}
          />
        ) : (
          <div className="text-sm text-slate-500 py-6">Create a consultation first to attach medical documents.</div>
        )}
      </div>
    </div>
  );
}
