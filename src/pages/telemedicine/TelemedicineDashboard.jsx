import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { TelemedicineService } from '../../services/telemedicineService';
import { ConsultationStatusBadge, ConsultationPriorityBadge, SyncStateBadge } from '../../components/telemedicine/StatusBadge';
import {
  Video,
  PlusCircle,
  Search,
  Clock,
  CheckCircle2,
  AlertTriangle,
  WifiOff,
  MessageSquare,
  RefreshCw,
  Stethoscope,
  ArrowRight
} from 'lucide-react';

export default function TelemedicineDashboard() {
  const { currentUser, isOnline } = useAuth();
  const [data, setData] = useState({
    stats: {
      total: 0,
      pending: 0,
      accepted: 0,
      inProgress: 0,
      completed: 0,
      queuedOffline: 0,
      failedSync: 0,
      unreadDoctorResponses: 0
    },
    recentConsultations: [],
    upcomingConsultations: [],
    priorityConsultations: [],
    allConsultations: []
  });
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [patientFilter, setPatientFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const res = await TelemedicineService.getDashboardData(currentUser);
      setData(res);
    } catch (err) {
      console.error('[TelemedicineDashboard] Load error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, [currentUser?.id, isOnline]);

  const handleManualSync = async () => {
    setSyncing(true);
    try {
      await TelemedicineService.syncPendingOperations(currentUser, { isManual: true });
      await loadDashboard();
    } finally {
      setSyncing(false);
    }
  };

  const filteredList = data.allConsultations.filter(c => {
    if (statusFilter !== 'all' && c.status !== statusFilter) return false;
    if (patientFilter && !((c.patientName || '').toLowerCase().includes(patientFilter.toLowerCase()) || (c.patientCode || '').toLowerCase().includes(patientFilter.toLowerCase()))) return false;
    if (dateFilter && !(c.createdAt || '').startsWith(dateFilter)) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        (c.consultationId || '').toLowerCase().includes(q) ||
        (c.patientName || '').toLowerCase().includes(q) ||
        (c.chiefComplaint || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  const statCards = [
    { label: 'Total Requests', value: data.stats.total, color: 'text-slate-900', bg: 'bg-slate-50 border-slate-200' },
    { label: 'Pending Review', value: data.stats.pending, color: 'text-indigo-700', bg: 'bg-indigo-50 border-indigo-200' },
    { label: 'Accepted', value: data.stats.accepted, color: 'text-teal-700', bg: 'bg-teal-50 border-teal-200' },
    { label: 'In Progress', value: data.stats.inProgress, color: 'text-cyan-700', bg: 'bg-cyan-50 border-cyan-200' },
    { label: 'Completed', value: data.stats.completed, color: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-200' },
    { label: 'Offline Queued', value: data.stats.queuedOffline, color: 'text-amber-800', bg: 'bg-amber-50 border-amber-200' },
    { label: 'Failed Sync', value: data.stats.failedSync, color: 'text-rose-700', bg: 'bg-rose-50 border-rose-200' },
    { label: 'Unread Doctor Replies', value: data.stats.unreadDoctorResponses, color: 'text-purple-700', bg: 'bg-purple-50 border-purple-200' }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-teal-100 text-teal-700 flex items-center justify-center">
            <Video className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Telemedicine Dashboard</h1>
            <p className="text-sm text-slate-500">
              Store-and-Forward Doctor Consultation System • {isOnline ? 'Online' : 'Offline Mode (Local IndexedDB)'}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleManualSync}
            disabled={syncing || !isOnline}
            className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium flex items-center gap-2 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
            <span>{syncing ? 'Syncing...' : 'Sync Queue'}</span>
          </button>
          <Link
            to="/telemedicine/new"
            className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold flex items-center gap-2 shadow-sm"
          >
            <PlusCircle className="w-4 h-4" />
            <span>New Consultation</span>
          </Link>
        </div>
      </div>

      {/* Offline Banner */}
      {!isOnline && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <WifiOff className="w-5 h-5 text-amber-700 flex-shrink-0" />
            <div>
              <p className="text-sm font-semibold text-amber-900">Offline Store-and-Forward Mode Active</p>
              <p className="text-xs text-amber-800">
                You can continue creating consultations, recording audio notes, and attaching documents. They will synchronize automatically when connectivity returns.
              </p>
            </div>
          </div>
          <Link to="/telemedicine/offline-queue" className="text-xs font-bold text-amber-900 underline whitespace-nowrap">
            View Queue ({data.stats.queuedOffline})
          </Link>
        </div>
      )}

      {/* 8 Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {statCards.map((card) => (
          <div key={card.label} className={`rounded-2xl border p-4 ${card.bg}`}>
            <p className="text-xs font-medium text-slate-600">{card.label}</p>
            <p className={`text-2xl font-bold mt-1 ${card.color}`}>{card.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ID, patient, complaint..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
        >
          <option value="all">All Statuses</option>
          <option value="draft">Draft</option>
          <option value="queued_offline">Queued Offline</option>
          <option value="awaiting_doctor">Awaiting Doctor</option>
          <option value="accepted">Accepted</option>
          <option value="in_progress">In Progress</option>
          <option value="response_available">Response Available</option>
          <option value="completed">Completed</option>
          <option value="failed_submission">Failed Submission</option>
        </select>
        <input
          type="text"
          value={patientFilter}
          onChange={(e) => setPatientFilter(e.target.value)}
          placeholder="Filter by patient name/ID..."
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
        />
        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
        />
      </div>

      {/* Priority & Recent Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Filtered / Recent List */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Consultations ({filteredList.length})</h2>
            <Link to="/telemedicine/requests" className="text-xs font-semibold text-teal-700 hover:underline flex items-center gap-1">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {loading ? (
            <div className="p-8 text-center text-sm text-slate-500">Loading telemedicine records...</div>
          ) : filteredList.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No consultations match the current filters.{' '}
              <Link to="/telemedicine/new" className="text-teal-700 font-semibold underline">Create a consultation</Link>.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredList.slice(0, 8).map((c) => (
                <Link
                  key={c.id}
                  to={`/telemedicine/consultations/${c.id}`}
                  className="block p-4 hover:bg-slate-50 transition"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-teal-700">{c.consultationId}</span>
                      <span className="text-sm font-semibold text-slate-900">{c.patientName}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <ConsultationPriorityBadge priority={c.priority} />
                      <ConsultationStatusBadge status={c.status} />
                      <SyncStateBadge syncStatus={c.syncStatus} />
                    </div>
                  </div>
                  <p className="text-sm text-slate-700 mt-1 line-clamp-1">{c.chiefComplaint}</p>
                  <p className="text-xs text-slate-400 mt-1">
                    Category: {c.category} • Requested: {new Date(c.createdAt).toLocaleString()}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Priority & Upcoming Sidebar */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600" />
              Priority Consultations ({data.priorityConsultations.length})
            </h3>
            {data.priorityConsultations.length === 0 ? (
              <p className="text-xs text-slate-500">No active priority or urgent reviews.</p>
            ) : (
              <div className="space-y-2">
                {data.priorityConsultations.slice(0, 4).map(c => (
                  <Link
                    key={c.id}
                    to={`/telemedicine/consultations/${c.id}`}
                    className="block p-3 rounded-xl bg-rose-50/70 border border-rose-200 hover:bg-rose-50"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-rose-900">{c.patientName}</span>
                      <ConsultationPriorityBadge priority={c.priority} />
                    </div>
                    <p className="text-xs text-rose-800 mt-1 line-clamp-1">{c.chiefComplaint}</p>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Clock className="w-4 h-4 text-teal-600" />
              Upcoming Scheduled ({data.upcomingConsultations.length})
            </h3>
            {data.upcomingConsultations.length === 0 ? (
              <p className="text-xs text-slate-500">No upcoming consultations scheduled.</p>
            ) : (
              <div className="space-y-2">
                {data.upcomingConsultations.slice(0, 4).map(c => (
                  <Link
                    key={c.id}
                    to={`/telemedicine/consultations/${c.id}`}
                    className="block p-3 rounded-xl bg-slate-50 border border-slate-200 hover:bg-slate-100"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-900">{c.patientName}</span>
                      <span className="text-teal-700 font-medium">{c.requestedConsultationDate}</span>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5 line-clamp-1">{c.chiefComplaint}</p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
