import React, { useState, useEffect } from 'react';
import { db } from '../../db/db';
import { Settings, CheckCircle2 } from 'lucide-react';

export default function TelemedicineSettings() {
  const [settings, setSettings] = useState({
    id: 'default',
    autoSyncEnabled: true,
    maxRetryAttempts: 5,
    allowAudioMessages: true,
    allowVideoConsultations: true,
    maxAttachmentSizeMb: 10
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    db.telemedicineSettings.get('default').then(s => {
      if (s) setSettings(s);
    });
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    await db.telemedicineSettings.put({
      ...settings,
      updatedAt: new Date().toISOString()
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center">
          <Settings className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Telemedicine Settings</h1>
          <p className="text-sm text-slate-500">Configure store-and-forward synchronization, audio notes, and clinical escalation</p>
        </div>
      </div>

      <form onSubmit={handleSave} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <label className="flex items-center justify-between p-3 rounded-xl border border-slate-200">
          <div>
            <div className="text-sm font-semibold text-slate-900">Automatic Sync on Reconnect</div>
            <div className="text-xs text-slate-500">Automatically submit queued offline consultations when network returns</div>
          </div>
          <input
            type="checkbox"
            checked={settings.autoSyncEnabled}
            onChange={(e) => setSettings({ ...settings, autoSyncEnabled: e.target.checked })}
          />
        </label>

        <label className="flex items-center justify-between p-3 rounded-xl border border-slate-200">
          <div>
            <div className="text-sm font-semibold text-slate-900">Enable Audio Voice Notes</div>
            <div className="text-xs text-slate-500">Allow workers to record and queue voice messages using browser MediaRecorder</div>
          </div>
          <input
            type="checkbox"
            checked={settings.allowAudioMessages}
            onChange={(e) => setSettings({ ...settings, allowAudioMessages: e.target.checked })}
          />
        </label>

        <label className="flex items-center justify-between p-3 rounded-xl border border-slate-200">
          <div>
            <div className="text-sm font-semibold text-slate-900">Enable Optional WebRTC Live Video</div>
            <div className="text-xs text-slate-500">Available when online; automatically disabled in offline mode</div>
          </div>
          <input
            type="checkbox"
            checked={settings.allowVideoConsultations}
            onChange={(e) => setSettings({ ...settings, allowVideoConsultations: e.target.checked })}
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Max Retry Attempts</label>
            <input
              type="number"
              min={1}
              max={10}
              value={settings.maxRetryAttempts}
              onChange={(e) => setSettings({ ...settings, maxRetryAttempts: Number(e.target.value) })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Max Attachment Size (MB)</label>
            <input
              type="number"
              min={1}
              max={10}
              value={settings.maxAttachmentSizeMb}
              onChange={(e) => setSettings({ ...settings, maxAttachmentSizeMb: Number(e.target.value) })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
          {saved ? (
            <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" /> Settings saved locally
            </span>
          ) : <span />}
          <button
            type="submit"
            className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold"
          >
            Save Settings
          </button>
        </div>
      </form>
    </div>
  );
}
