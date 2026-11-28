import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { TelemedicineService } from '../../services/telemedicineService';
import { db } from '../../db/db';
import { ConsultationStatusBadge, ConsultationPriorityBadge } from '../../components/telemedicine/StatusBadge';
import { History, Printer, Eye, Search } from 'lucide-react';

export default function ConsultationHistory() {
  const { currentUser } = useAuth();
  const [consultations, setConsultations] = useState([]);
  const [patientsMap, setPatientsMap] = useState({});
  const [search, setSearch] = useState('');

  useEffect(() => {
    Promise.all([
      TelemedicineService.getDashboardData(currentUser),
      db.patients.toArray()
    ]).then(([dash, pats]) => {
      setConsultations(dash.allConsultations || []);
      const map = {};
      pats.forEach(p => {
        map[p.id] = p;
        map[p.patientId] = p;
      });
      setPatientsMap(map);
    });
  }, [currentUser?.id]);

  const filtered = consultations.filter(c => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      (c.consultationId || '').toLowerCase().includes(q) ||
      (c.patientName || '').toLowerCase().includes(q) ||
      (c.category || '').toLowerCase().includes(q) ||
      (c.assignedDoctorName || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center">
            <History className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Consultation History & PDF Reports</h1>
            <p className="text-sm text-slate-500">Complete audit trail of consultation requests, responses, and downloadable reports</p>
          </div>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search history..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Consultation ID</th>
                <th className="px-4 py-3">Patient</th>
                <th className="px-4 py-3">Doctor</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Requested</th>
                <th className="px-4 py-3">Submitted</th>
                <th className="px-4 py-3">Responded</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Report</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-4 py-8 text-center text-slate-500">
                    No consultation history found.
                  </td>
                </tr>
              ) : (
                filtered.map(c => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono font-bold text-teal-700">{c.consultationId}</td>
                    <td className="px-4 py-3 font-medium text-slate-900">{c.patientName}</td>
                    <td className="px-4 py-3 text-slate-600">{c.assignedDoctorName || 'Unassigned'}</td>
                    <td className="px-4 py-3 capitalize text-slate-600">{c.category}</td>
                    <td className="px-4 py-3 text-slate-500">{c.requestedAt ? new Date(c.requestedAt).toLocaleDateString() : '-'}</td>
                    <td className="px-4 py-3 text-slate-500">{c.submittedAt ? new Date(c.submittedAt).toLocaleDateString() : 'Local'}</td>
                    <td className="px-4 py-3 text-slate-500">{c.respondedAt ? new Date(c.respondedAt).toLocaleDateString() : '-'}</td>
                    <td className="px-4 py-3"><ConsultationPriorityBadge priority={c.priority} /></td>
                    <td className="px-4 py-3"><ConsultationStatusBadge status={c.status} /></td>
                    <td className="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                      <Link
                        to={`/telemedicine/consultations/${c.id}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-100"
                      >
                        <Eye className="w-3.5 h-3.5" /> View
                      </Link>
                      <button
                        type="button"
                        onClick={() => TelemedicineService.exportConsultationPdf(c, patientsMap[c.patientId])}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-50 text-teal-700 hover:bg-teal-100 text-xs font-semibold"
                      >
                        <Printer className="w-3.5 h-3.5" /> PDF
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
