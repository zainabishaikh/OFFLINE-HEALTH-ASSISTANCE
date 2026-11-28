import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from '../hooks/useTranslation';
import { MaternalService } from '../services/maternalService';
import { ClinicalCalculators } from '../utils/clinicalCalculators';
import { db } from '../db/db';
import PregnancyRegisterModal from '../components/maternal/PregnancyRegisterModal';
import AncVisitModal from '../components/maternal/AncVisitModal';
import MaternalDetailModal from '../components/maternal/MaternalDetailModal';
import DeliveryModal from '../components/maternal/DeliveryModal';
import {
  HeartHandshake,
  Search,
  Filter,
  PlusCircle,
  Eye,
  Stethoscope,
  Activity,
  Baby,
  Share2,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Clock,
  User,
  ShieldAlert,
Sparkles,
  ArrowRight,
  TrendingUp,
  RefreshCw,
  X
} from 'lucide-react';

export default function Maternal() {
  const { currentUser, isOnline } = useAuth();
  const { t } = useTranslation();

  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    trimester1: 0,
    trimester2: 0,
    trimester3: 0,
    highRisk: 0,
    delivered: 0
  });

  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [trimesterFilter, setTrimesterFilter] = useState('all');
  const [riskFilter, setRiskFilter] = useState('all');
  const [villageFilter, setVillageFilter] = useState('all');

  // Modals
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [showAncModal, setShowAncModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showDeliveryModal, setShowDeliveryModal] = useState(false);
  const [selectedMaternal, setSelectedMaternal] = useState(null);
  const [selectedMaternalId, setSelectedMaternalId] = useState(null);

  useEffect(() => {
    loadData();
  }, [searchQuery, statusFilter, trimesterFilter, riskFilter, villageFilter]);

  async function loadData() {
    setLoading(true);
    try {
      const [s, list] = await Promise.all([
        MaternalService.getDashboardStats(),
        MaternalService.getMaternalRecords({
          query: searchQuery,
          status: statusFilter,
          trimester: trimesterFilter,
          riskLevel: riskFilter,
          village: villageFilter
        })
      ]);
      setStats(s);
      setRecords(list);
    } catch (err) {
      console.error('[Maternal] Failed to load data:', err);
    } finally {
      setLoading(false);
    }
  }

  

  const villages = Array.from(new Set(records.map(r => r.patient?.villageHamlet).filter(Boolean)));

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Maternal Healthcare & Antenatal Care (ANC)
            </h1>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-pink-100 text-pink-800 border border-pink-200">
              National Health Mission Protocol
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Comprehensive Pregnancy Surveillance • High-Risk Triage • Gestational Timeline & EDD Tracker • PNC Scheduling
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={() => setShowRegisterModal(true)}
            className="px-4 py-2.5 bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white rounded-xl text-xs font-bold shadow-md shadow-pink-600/20 transition-all flex items-center gap-2"
          >
            <PlusCircle className="w-4 h-4" />
            <span>+ Register Pregnant Mother</span>
          </button>
        </div>
      </div>

      {/* Automated Verification Suite Results Banner */}
      {/* 6 Real-time Database Statistics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
            Total Registered
          </span>
          <div className="text-2xl font-black text-slate-900">{stats.total}</div>
          <span className="text-[10px] text-teal-600 font-semibold mt-1 block">In local IndexedDB</span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
            Active ANC
          </span>
          <div className="text-2xl font-black text-teal-700">{stats.active}</div>
          <span className="text-[10px] text-teal-600 font-semibold mt-1 block">Current gestations</span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
            1st Trimester
          </span>
          <div className="text-2xl font-black text-blue-700">{stats.trimester1}</div>
          <span className="text-[10px] text-blue-600 font-semibold mt-1 block">Early registration</span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
            2nd Trimester
          </span>
          <div className="text-2xl font-black text-teal-700">{stats.trimester2}</div>
          <span className="text-[10px] text-teal-600 font-semibold mt-1 block">Mid pregnancy</span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
            3rd Trimester
          </span>
          <div className="text-2xl font-black text-pink-700">{stats.trimester3}</div>
          <span className="text-[10px] text-pink-600 font-semibold mt-1 block">Delivery planning</span>
        </div>

        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 shadow-sm">
          <span className="text-[10px] font-bold uppercase tracking-wider text-rose-500 block mb-1">
            High-Risk (HRP)
          </span>
          <div className="text-2xl font-black text-rose-700">{stats.highRisk}</div>
          <span className="text-[10px] text-rose-600 font-semibold mt-1 block">Intensified review</span>
        </div>
      </div>

      {/* High-Risk Maternal Alert Banner */}
      {stats.highRisk > 0 && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-rose-50 via-pink-50 to-amber-50 border border-rose-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center flex-shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-rose-900">
                {stats.highRisk} High-Risk Pregnancies Require Clinical Surveillance
              </h4>
              <p className="text-[11px] text-rose-700 mt-0.5">
                Screened positive for gestational hypertension, severe anemia, previous cesarean scar, or danger signs under PMSMA protocol.
              </p>
            </div>
          </div>
          <button
            onClick={() => setRiskFilter('high')}
            className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-sm transition-colors flex-shrink-0"
          >
            View High-Risk Mothers
          </button>
        </div>
      )}

      {/* Search & Multi-Parameter Filter Controls */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          
          {/* Search Box */}
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by mother name, Patient ID, phone, hamlet..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500"
            />
          </div>

          {/* Trimester Filter */}
          <div>
            <select
              value={trimesterFilter}
              onChange={(e) => setTrimesterFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-pink-500 font-medium text-slate-700"
            >
              <option value="all">All Trimesters</option>
              <option value="1">1st Trimester (1 - 12w)</option>
              <option value="2">2nd Trimester (13 - 27w)</option>
              <option value="3">3rd Trimester (28w+)</option>
            </select>
          </div>

          {/* Risk Filter */}
          <div>
            <select
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-pink-500 font-medium text-slate-700"
            >
              <option value="all">All Risk Levels</option>
              <option value="high">High-Risk (HRP)</option>
              <option value="normal">Normal Risk</option>
            </select>
          </div>

          {/* Village Filter */}
          <div>
            <select
              value={villageFilter}
              onChange={(e) => setVillageFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-pink-500 font-medium text-slate-700"
            >
              <option value="all">All Hamlets</option>
              {villages.map(v => (
                <option key={v} value={v}>{v}</option>
              ))}
            </select>
          </div>

        </div>
      </div>

      {/* Maternal Records Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-slate-900">Antenatal Mothers Registry</h3>
            <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-600">
              {records.length} records
            </span>
          </div>

          <button
            onClick={loadData}
            title="Refresh registry"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {loading ? (
          <div className="p-12 text-center text-xs text-slate-400">Loading maternal registry...</div>
        ) : records.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400 space-y-2">
            <HeartHandshake className="w-8 h-8 text-slate-300 mx-auto" />
            <p>No maternal records match your selected filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3.5">Mother & Hamlet</th>
                  <th className="px-4 py-3.5">Obstetric Dates (LMP / EDD)</th>
                  <th className="px-4 py-3.5">Gestation & Trimester</th>
                  <th className="px-4 py-3.5">Latest Vitals</th>
                  <th className="px-4 py-3.5">HRP Risk Triage</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {records.map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-50/80 transition-colors">
                    {/* Mother & Demographics */}
                    <td className="px-6 py-4">
                      <div>
                        <div className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                          <span>{rec.patient.name}</span>
                          {rec.patient.bloodGroup && (
                            <span className="text-[10px] font-semibold text-pink-700 bg-pink-50 px-1.5 py-0.2 rounded border border-pink-200">
                              {rec.patient.bloodGroup}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500">
                          {rec.patient.patientId} • {rec.patient.age}y • {rec.patient.villageHamlet}
                        </p>
                      </div>
                    </td>

                    {/* LMP / EDD */}
                    <td className="px-4 py-4">
                      <div className="space-y-0.5">
                        <p className="text-slate-700">LMP: <span className="font-semibold">{rec.lmp}</span></p>
                        <p className="text-slate-900 font-bold">EDD: {rec.calculatedEdd.formatted}</p>
                        {rec.status !== 'delivered' && (
                          <span className="text-[10px] text-pink-700 block">
                            {rec.gestationalAge.daysToEdd} days remaining
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Gestation & Trimester */}
                    <td className="px-4 py-4">
                      <div className="space-y-1">
                        <span className="font-bold text-slate-900 block text-xs">
                          {rec.gestationalAge.text}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border inline-block ${rec.gestationalAge.trimesterBadge}`}>
                          {rec.status === 'delivered' ? 'Delivered' : rec.gestationalAge.trimesterLabel}
                        </span>
                      </div>
                    </td>

                    {/* Latest Vitals */}
                    <td className="px-4 py-4">
                      {rec.latestVisit ? (
                        <div className="space-y-0.5">
                          <p className="font-bold text-slate-800">
                            BP: {rec.latestVisit.systolicBp}/{rec.latestVisit.diastolicBp} mmHg
                          </p>
                          <p className="text-[11px] text-slate-500">
                            Wt: {rec.latestVisit.weightKg} kg • Hb: {rec.latestVisit.hemoglobin ? `${rec.latestVisit.hemoglobin} g/dL` : '--'}
                          </p>
                          <span className="text-[10px] text-teal-600 block">
                            ANC #{rec.latestVisit.visitNumber} on {rec.latestVisit.visitDate}
                          </span>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">No ANC visit logged</span>
                      )}
                    </td>

                    {/* HRP Risk Triage */}
                    <td className="px-4 py-4">
                      <div className="space-y-1">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border inline-block ${rec.hrp.badge}`}>
                          {rec.hrp.riskTier}
                        </span>
                        {rec.hrp.riskFactors.length > 0 && (
                          <p className="text-[10px] text-rose-700 font-medium truncate max-w-[160px]" title={rec.hrp.riskFactors.map(r => r.factor).join(', ')}>
                            {rec.hrp.riskFactors[0].factor}
                          </p>
                        )}
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => {
                            setSelectedMaternalId(rec.id);
                            setShowDetailModal(true);
                          }}
                          title="View MCP Card & Full History"
                          className="p-1.5 text-slate-500 hover:text-pink-600 hover:bg-pink-50 rounded-lg transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        {rec.status !== 'delivered' && (
                          <>
                            <button
                              onClick={() => {
                                setSelectedMaternal(rec);
                                setShowAncModal(true);
                              }}
                              title="Record Antenatal Checkup (ANC)"
                              className="p-1.5 text-slate-500 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition-colors"
                            >
                              <Stethoscope className="w-4 h-4" />
                            </button>

                            <button
                              onClick={() => {
                                setSelectedMaternal(rec);
                                setShowDeliveryModal(true);
                              }}
                              title="Log Delivery & Birth Outcome"
                              className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                            >
                              <Baby className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modals */}
      <PregnancyRegisterModal
        isOpen={showRegisterModal}
        onClose={() => setShowRegisterModal(false)}
        onRegistered={loadData}
        currentUser={currentUser}
      />

      <AncVisitModal
        isOpen={showAncModal}
        onClose={() => {
          setShowAncModal(false);
          setSelectedMaternal(null);
        }}
        maternalRecord={selectedMaternal}
        onVisitRecorded={loadData}
        currentUser={currentUser}
      />

      <MaternalDetailModal
        isOpen={showDetailModal}
        onClose={() => {
          setShowDetailModal(false);
          setSelectedMaternalId(null);
        }}
        maternalId={selectedMaternalId}
        onRecordUpdated={loadData}
        onOpenAncModal={(rec) => {
          setSelectedMaternal(rec);
          setShowAncModal(true);
        }}
        onOpenDeliveryModal={(rec) => {
          setSelectedMaternal(rec);
          setShowDeliveryModal(true);
        }}
        currentUser={currentUser}
      />

      <DeliveryModal
        isOpen={showDeliveryModal}
        onClose={() => {
          setShowDeliveryModal(false);
          setSelectedMaternal(null);
        }}
        maternalRecord={selectedMaternal}
        onDeliveryLogged={loadData}
        currentUser={currentUser}
      />

    </div>
  );
}
