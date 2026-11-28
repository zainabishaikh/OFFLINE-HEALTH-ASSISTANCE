import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../db/db';
import { TelemedicineService } from '../../services/telemedicineService';
import { SyncStateBadge, ConsultationStatusBadge } from '../../components/telemedicine/StatusBadge';
import { RefreshCw, WifiOff, CheckCircle2, AlertCircle, Edit3, CloudUpload } from 'lucide-react';

export default function OfflineQueue() {
  const { currentUser, isOnline } = useAuth();
  const [consultations, setConsultations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [attachments, setAttachments] = useState([]);
  const [logs, setLogs] = useState([]);
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState(localStorage.getItem('offline_health_tm_last_sync') || null);
  const [syncResult, setSyncResult] = useState(null);

  const loadQueue = async () => {
    const [cons, msgs, atts, sLogs] = await Promise.all([
      db.telemedicineConsultations.toArray(),
      db.telemedicineMessages.toArray(),
      db.telemedicineAttachments.toArray(),
      db.telemedicineSyncLogs.toArray()
    ]);
    setConsultations(cons.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)));
    setMessages(msgs);
    setAttachments(atts);
    setLogs(sLogs.reverse().slice(0, 30));
    setLastSync(localStorage.getItem('offline_health_tm_last_sync') || null);
  };

  useEffect(() => {
    loadQueue();
  }, [currentUser?.id, isOnline]);

  const handleRetrySync = async () => {
    setSyncing(true);
    setSyncResult(null);
    try {
      const res = await TelemedicineService.syncPendingOperations(currentUser, { isManual: true });
      setSyncResult(res);
      await loadQueue();
    } finally {
      setSyncing(false);
    }
  };

  const pendingConsultations = consultations.filter(c => ['pending', 'failed', 'local_only'].includes(c.syncStatus));
  const syncedConsultations = consultations.filter(c => c.syncStatus === 'synced');
  const failedConsultations = consultations.filter(c => c.syncStatus === 'failed');
  const pendingMessages = messages.filter(m => ['pending', 'failed'].includes(m.syncStatus));
  const pendingAttachments = attachments.filter(a => ['pending', 'failed'].includes(a.syncStatus));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
            <CloudUpload className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Store-and-Forward Offline Queue</h1>
            <p className="text-sm text-slate-500">
              Distinguishes local IndexedDB storage from server-confirmed submissions • Last sync: {lastSync ? new Date(lastSync).toLocaleString() : 'Never'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleRetrySync}
          disabled={syncing || !isOnline}
          className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold flex items-center gap-2 disabled:opacity-50 self-start"
        >
          <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
          <span>{syncing ? 'Synchronizing...' : 'Manual Sync / Retry All'}</span>
        </button>
      </div>

      {!isOnline && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-900 flex items-center gap-2">
          <WifiOff className="w-4 h-4 flex-shrink-0" />
          <span>Device is currently offline. Local records are safely persisted in IndexedDB and will sync automatically when connectivity returns.</span>
        </div>
      )}

      {syncResult && (
        <div className={`rounded-xl p-3 text-xs border ${syncResult.success ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-800'}`}>
          Sync finished: {syncResult.synced} item(s) confirmed by server, {syncResult.failed} failed.
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <div className="text-xs text-amber-800 font-medium">Pending Submissions</div>
          <div className="text-2xl font-bold text-amber-900 mt-1">
            {pendingConsultations.length + pendingMessages.length + pendingAttachments.length}
          </div>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
          <div className="text-xs text-emerald-800 font-medium">Server Confirmed</div>
          <div className="text-2xl font-bold text-emerald-900 mt-1">{syncedConsultations.length}</div>
        </div>
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4">
          <div className="text-xs text-rose-800 font-medium">Failed Submissions</div>
          <div className="text-2xl font-bold text-rose-900 mt-1">{failedConsultations.length}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div className="text-xs text-slate-600 font-medium">Pending Attachments / Audio</div>
          <div className="text-2xl font-bold text-slate-900 mt-1">{pendingAttachments.length}</div>
        </div>
      </div>

      {/* Pending / Failed Queue Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 font-bold text-sm text-slate-900">
          Pending & Failed Local Queue ({pendingConsultations.length})
        </div>
        {pendingConsultations.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 flex flex-col items-center gap-2">
            <CheckCircle2 className="w-6 h-6 text-emerald-600" />
            <span>All local consultations are synchronized with the central server.</span>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {pendingConsultations.map(c => (
              <div key={c.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-teal-700">{c.consultationId}</span>
                    <ConsultationStatusBadge status={c.status} />
                    <SyncStateBadge syncStatus={c.syncStatus} />
                  </div>
                  <p className="text-sm font-medium text-slate-900 mt-1">{c.chiefComplaint}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Operation: {c.operationId} • Retries: {c.retryCount || 0}
                    {c.lastSyncError && <span className="text-rose-600 ml-2">Error: {c.lastSyncError}</span>}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    to={`/telemedicine/new/${c.id}`}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit Draft
                  </Link>
                  <Link
                    to={`/telemedicine/consultations/${c.id}`}
                    className="px-3 py-1.5 rounded-lg bg-teal-50 text-teal-700 text-xs font-semibold"
                  >
                    Open
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Synchronization History Logs */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 font-bold text-sm text-slate-900">
          Synchronization History ({logs.length})
        </div>
        {logs.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500">No synchronization events logged yet.</div>
        ) : (
          <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
            {logs.map(l => (
              <div key={l.id} className="px-5 py-3 flex items-center justify-between gap-3 text-xs">
                <div>
                  <span className="font-mono font-semibold text-slate-800">{l.entity}</span> ({l.entityId})
                  {l.errorMessage && <span className="text-rose-600 ml-2">— {l.errorMessage}</span>}
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className={`px-2 py-0.5 rounded-full font-semibold ${
                    l.status === 'success' ? 'bg-emerald-100 text-emerald-800' :
                    l.status === 'failed' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                  }`}>
                    {l.status}
                  </span>
                  <span className="text-slate-400">{new Date(l.timestamp).toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
