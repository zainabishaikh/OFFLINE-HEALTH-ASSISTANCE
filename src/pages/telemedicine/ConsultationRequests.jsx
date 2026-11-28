import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { TelemedicineService } from '../../services/telemedicineService';
import { ConsultationStatusBadge, ConsultationPriorityBadge, SyncStateBadge } from '../../components/telemedicine/StatusBadge';
import { Search, PlusCircle, Edit3, Eye, ChevronLeft, ChevronRight } from 'lucide-react';

export default function ConsultationRequests() {
  const { currentUser } = useAuth();
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  useEffect(() => {
    setLoading(true);
    TelemedicineService.getDashboardData(currentUser)
      .then(res => setConsultations(res.allConsultations || []))
      .finally(() => setLoading(false));
  }, [currentUser?.id]);

  const filtered = consultations.filter(c => {
    if (statusFilter !== 'all' && c.status !== statusFilter) return false;
    if (categoryFilter !== 'all' && c.category !== categoryFilter) return false;
    if (priorityFilter !== 'all' && c.priority !== priorityFilter) return false;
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

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Consultation Requests</h1>
          <p className="text-sm text-slate-500">Manage all patient-linked consultation requests and drafts</p>
        </div>
        <Link
          to="/telemedicine/new"
          className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold flex items-center gap-2 self-start"
        >
          <PlusCircle className="w-4 h-4" /> New Consultation
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search consultation..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
        </div>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white">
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
        <select value={categoryFilter} onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }} className="rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white">
          <option value="all">All Categories</option>
          <option value="general">General</option>
          <option value="maternal">Maternal</option>
          <option value="child">Child</option>
          <option value="chronic">Chronic</option>
          <option value="assessment_review">Assessment Review</option>
          <option value="referral">Referral</option>
        </select>
        <select value={priorityFilter} onChange={(e) => { setPriorityFilter(e.target.value); setPage(1); }} className="rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white">
          <option value="all">All Priorities</option>
          <option value="routine">Routine</option>
          <option value="priority_review">Priority Review</option>
          <option value="urgent_clinical_review">Urgent Clinical Review</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading consultations...</div>
        ) : paginated.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">No consultation requests found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Patient</th>
                  <th className="px-4 py-3">Chief Complaint</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Sync</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginated.map(c => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono text-xs font-bold text-teal-700">{c.consultationId}</td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">{c.patientName}</div>
                      <div className="text-xs text-slate-400">{c.patientCode}</div>
                    </td>
                    <td className="px-4 py-3 max-w-xs truncate text-slate-700">{c.chiefComplaint}</td>
                    <td className="px-4 py-3"><ConsultationPriorityBadge priority={c.priority} /></td>
                    <td className="px-4 py-3"><ConsultationStatusBadge status={c.status} /></td>
                    <td className="px-4 py-3"><SyncStateBadge syncStatus={c.syncStatus} /></td>
                    <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                      {['draft', 'queued_offline', 'failed_submission'].includes(c.status) && (
                        <Link
                          to={`/telemedicine/new/${c.id}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-100"
                        >
                          <Edit3 className="w-3.5 h-3.5" /> Edit
                        </Link>
                      )}
                      <Link
                        to={`/telemedicine/consultations/${c.id}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-50 text-teal-700 hover:bg-teal-100 text-xs font-semibold"
                      >
                        <Eye className="w-3.5 h-3.5" /> Open
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
            <span>Page {page} of {totalPages} ({filtered.length} total)</span>
            <div className="flex gap-1">
              <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="p-1.5 rounded-lg border disabled:opacity-40"><ChevronLeft className="w-4 h-4" /></button>
              <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} className="p-1.5 rounded-lg border disabled:opacity-40"><ChevronRight className="w-4 h-4" /></button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
