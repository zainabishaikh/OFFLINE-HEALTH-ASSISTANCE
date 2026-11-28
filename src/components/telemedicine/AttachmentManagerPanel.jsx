import React, { useState } from 'react';
import { TelemedicineService, ALLOWED_ATTACHMENT_TYPES, MAX_ATTACHMENT_SIZE_BYTES } from '../../services/telemedicineService';
import { FileText, Upload, Download, Eye, AlertCircle, Paperclip, CheckCircle2, Clock } from 'lucide-react';

export default function AttachmentManagerPanel({
  consultationId,
  patientId,
  attachments = [],
  user,
  onUploaded
}) {
  const [category, setCategory] = useState('medical_report');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [previewUrl, setPreviewUrl] = useState(null);
  const [previewType, setPreviewType] = useState('');
  const [previewName, setPreviewName] = useState('');

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');

    if (!ALLOWED_ATTACHMENT_TYPES.includes(file.type)) {
      setError(`Unsupported file type (${file.type || 'unknown'}). Allowed: PDF, JPEG, PNG.`);
      e.target.value = '';
      return;
    }
    if (file.size > MAX_ATTACHMENT_SIZE_BYTES) {
      setError('File exceeds 10 MB limit.');
      e.target.value = '';
      return;
    }

    setUploading(true);
    try {
      const dataBase64 = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const saved = await TelemedicineService.saveAttachment(
        consultationId,
        patientId,
        {
          fileName: file.name,
          mimeType: file.type,
          dataBase64,
          fileSize: file.size,
          category
        },
        user
      );
      onUploaded?.(saved);
    } catch (err) {
      setError(err.message || 'Failed to save attachment.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleOpen = async (att, download = false) => {
    setError('');
    try {
      const url = await TelemedicineService.getSecureAttachmentBlobUrl(att, user);
      if (download) {
        const a = document.createElement('a');
        a.href = url;
        a.download = att.fileName;
        a.click();
      } else {
        setPreviewUrl(url);
        setPreviewType(att.mimeType);
        setPreviewName(att.fileName);
      }
    } catch (err) {
      setError(err.message || 'Access denied or file unavailable.');
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h4 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
            <Paperclip className="w-4 h-4 text-teal-600" />
            Attach Medical Document (PDF / JPEG / PNG, max 10 MB)
          </h4>
          <p className="text-xs text-slate-500 mt-0.5">
            Files are stored securely without public URLs. Offline uploads queue automatically.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="text-xs border border-slate-300 rounded-lg px-2.5 py-2 bg-white"
          >
            <option value="medical_report">Medical Report</option>
            <option value="lab_result">Lab Result</option>
            <option value="prescription">Prescription</option>
            <option value="clinical_photo">Clinical Photo</option>
            <option value="other">Other</option>
          </select>
          <label className="cursor-pointer px-3 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold flex items-center gap-1.5">
            <Upload className="w-3.5 h-3.5" />
            <span>{uploading ? 'Saving...' : 'Upload File'}</span>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
              onChange={handleFileChange}
              disabled={uploading}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {attachments.length === 0 ? (
        <div className="text-center py-8 text-sm text-slate-500 border border-dashed border-slate-200 rounded-xl">
          No medical documents attached to this consultation yet.
        </div>
      ) : (
        <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl bg-white">
          {attachments.map((att) => (
            <div key={att.id} className="p-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center flex-shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">{att.fileName}</p>
                  <p className="text-xs text-slate-500">
                    {att.category?.replace(/_/g, ' ')} • {(att.fileSize / 1024).toFixed(1)} KB •{' '}
                    {att.syncStatus === 'synced' ? (
                      <span className="text-emerald-700 inline-flex items-center gap-0.5">
                        <CheckCircle2 className="w-3 h-3" /> Synced
                      </span>
                    ) : (
                      <span className="text-amber-700 inline-flex items-center gap-0.5">
                        <Clock className="w-3 h-3" /> Queued Offline
                      </span>
                    )}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => handleOpen(att, false)}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 flex items-center gap-1"
                >
                  <Eye className="w-3.5 h-3.5" /> View
                </button>
                <button
                  type="button"
                  onClick={() => handleOpen(att, true)}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" /> Save
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {previewUrl && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-xl">
            <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-900 truncate">{previewName}</span>
              <button
                type="button"
                onClick={() => {
                  URL.revokeObjectURL(previewUrl);
                  setPreviewUrl(null);
                }}
                className="text-xs font-semibold text-slate-600 hover:text-slate-900 px-2 py-1 rounded bg-slate-100"
              >
                Close
              </button>
            </div>
            <div className="p-4 flex-1 overflow-auto flex items-center justify-center bg-slate-100">
              {previewType.startsWith('image/') ? (
                <img src={previewUrl} alt={previewName} className="max-h-[70vh] rounded-lg object-contain" />
              ) : previewType.startsWith('audio/') ? (
                <audio controls src={previewUrl} className="w-full max-w-md" />
              ) : (
                <iframe src={previewUrl} title={previewName} className="w-full h-[65vh] rounded-lg bg-white" />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
