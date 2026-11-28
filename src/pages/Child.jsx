import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from '../hooks/useTranslation';
import { ChildService } from '../services/childService';
import { ClinicalCalculators } from '../utils/clinicalCalculators';
import { db } from '../db/db';
import ChildRegisterModal from '../components/child/ChildRegisterModal';
import GrowthMeasurementModal from '../components/child/GrowthMeasurementModal';
import ImmunizationModal from '../components/child/ImmunizationModal';
import ChildDetailModal from '../components/child/ChildDetailModal';
import {
  Baby,
  Search,
  PlusCircle,
  Eye,
  Scale,
  ShieldCheck,
  Share2,
  AlertTriangle,
  CheckCircle2,
  User,
  ShieldAlert,
Sparkles,
  RefreshCw,
  Clock,
  Filter
} from 'lucide-react';

export default function Child() {
  const { currentUser, isOnline } = useAuth();
  const { t } = useTranslation();

  const [stats, setStats] = useState({
    total: 0,
    normalGrowth: 0,
    mamCount: 0,
    samCount: 0,
    overdueVaccines: 0,
    upToDateCount: 0
  });

  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [nutritionFilter, setNutritionFilter] = useState('all');
  const [immunizationFilter, setImmunizationFilter] = useState('all');
  const [villageFilter, setVillageFilter] = useState('all');

  // Modals
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [showGrowthModal, setShowGrowthModal] = useState(false);
  const [showVaxModal, setShowVaxModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedChild, setSelectedChild] = useState(null);
  const [selectedChildId, setSelectedChildId] = useState(null);
  const [targetVaccine, setTargetVaccine] = useState(null);

  useEffect(() => {
    loadData();
  }, [searchQuery, nutritionFilter, immunizationFilter, villageFilter]);

  async function loadData() {
    setLoading(true);
    try {
      const [s, list] = await Promise.all([
        ChildService.getDashboardStats(),
        ChildService.getChildRecords({
          query: searchQuery,
          nutritionFilter,
          immunizationFilter,
          village: villageFilter
        })
      ]);
      setStats(s);
      setRecords(list);
    } catch (err) {
      console.error('[Child] Failed to load data:', err);
    } finally {
      setLoading(false);
    }
  }

  const villages = Array.from(new Set(records.map(r => r.villageHamlet).filter(Boolean)));

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Child Healthcare & Universal Immunization
            </h1>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800 border border-indigo-200">
              WHO Growth Standards • UIP India
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Infant & Child Health (0-5y) • Growth Surveillance & MUAC Malnutrition Triage (SAM/MAM) • Universal Vaccine Schedule
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={() => setShowRegisterModal(true)}
            className="px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-teal-600 hover:from-indigo-700 hover:to-teal-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/20 transition-all flex items-center gap-2"
          >
            <PlusCircle className="w-4 h-4" />
            <span>+ Register Child (0-5 Years)</span>
          </button>
        </div>
      </div>

      {/* Automated Verification Suite Results Banner */}
      {/* 6 Real-time Database Statistics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
            Total Monitored
          </span>
          <div className="text-2xl font-black text-slate-900">{stats.total}</div>
          <span className="text-[10px] text-indigo-600 font-semibold mt-1 block">Under-5 cohort</span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
            Normal Growth
          </span>
          <div className="text-2xl font-black text-emerald-700">{stats.normalGrowth}</div>
          <span className="text-[10px] text-emerald-600 font-semibold mt-1 block">Healthy z-scores</span>
        </div>

        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 shadow-sm">
          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 block mb-1">
            MAM (Yellow Zone)
          </span>
          <div className="text-2xl font-black text-amber-800">{stats.mamCount}</div>
          <span className="text-[10px] text-amber-700 font-semibold mt-1 block">Anganwadi SNP</span>
        </div>

        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 shadow-sm">
          <span className="text-[10px] font-bold uppercase tracking-wider text-rose-700 block mb-1">
            SAM (Red Zone Alert)
          </span>
          <div className="text-2xl font-black text-rose-700">{stats.samCount}</div>
          <span className="text-[10px] text-rose-600 font-semibold mt-1 block">NRC admission</span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
            Fully Immunized
          </span>
          <div className="text-2xl font-black text-teal-700">{stats.upToDateCount}</div>
          <span className="text-[10px] text-teal-600 font-semibold mt-1 block">Up to date</span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
            Overdue Vaccines
          </span>
          <div className="text-2xl font-black text-orange-700">{stats.overdueVaccines}</div>
          <span className="text-[10px] text-orange-600 font-semibold mt-1 block">Catch-up needed</span>
        </div>
      </div>

      {/* Malnutrition Emergency Alert Banner */}
      {stats.samCount > 0 && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-rose-50 via-pink-50 to-amber-50 border border-rose-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center flex-shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-rose-900">
                {stats.samCount} Children in Severe Acute Malnutrition (SAM) Red Zone
              </h4>
              <p className="text-[11px] text-rose-700 mt-0.5">
                Mid-Upper Arm Circumference &lt;11.5 cm or severe wasting. Immediate therapeutic feeding and Nutrition Rehabilitation Centre (NRC) admission required.
              </p>
            </div>
          </div>
          <button
            onClick={() => setNutritionFilter('sam')}
            className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-sm transition-colors flex-shrink-0"
          >
            View SAM Children
          </button>
        </div>
      )}

      {/* Search & Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by child name, Patient ID, phone, village..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>

          <div>
            <select
              value={nutritionFilter}
              onChange={(e) => setNutritionFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 font-medium text-slate-700"
            >
              <option value="all">All Nutritional Status</option>
              <option value="sam">SAM (Red Zone Alert)</option>
              <option value="mam">MAM (Yellow Zone)</option>
              <option value="normal">Normal Healthy Growth</option>
            </select>
          </div>

          <div>
            <select
              value={immunizationFilter}
              onChange={(e) => setImmunizationFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 font-medium text-slate-700"
            >
              <option value="all">All Immunization States</option>
              <option value="overdue">Overdue Vaccines</option>
              <option value="uptodate">Up to Date</option>
            </select>
          </div>

          <div>
            <select
              value={villageFilter}
              onChange={(e) => setVillageFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 font-medium text-slate-700"
            >
              <option value="all">All Hamlets</option>
              {villages.map(v => (
                <option key={v} value={v}>{v}</option>
              ))}
            </select>
          </div>

        </div>
      </div>

      {/* Children Registry Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-slate-900">Child Health & Immunization Cohort</h3>
            <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-600">
              {records.length} children
            </span>
          </div>

          <button
            onClick={loadData}
            title="Refresh"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {loading ? (
          <div className="p-12 text-center text-xs text-slate-400">Loading child records...</div>
        ) : records.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400 space-y-2">
            <Baby className="w-8 h-8 text-slate-300 mx-auto" />
            <p>No child records match your filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3.5">Child & Demographics</th>
                  <th className="px-4 py-3.5">Age & DOB</th>
                  <th className="px-4 py-3.5">Growth & Anthropometry</th>
                  <th className="px-4 py-3.5">Nutritional Triage</th>
                  <th className="px-4 py-3.5">Immunization (UIP)</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {records.map((child) => (
                  <tr key={child.id} className="hover:bg-slate-50/80 transition-colors">
                    {/* Child Demographics */}
                    <td className="px-6 py-4">
                      <div>
                        <div className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                          <span>{child.name}</span>
                          <span className="text-[10px] font-semibold text-indigo-700 bg-indigo-50 px-1.5 py-0.2 rounded border border-indigo-200 uppercase">
                            {child.gender}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500">
                          {child.patientId} • {child.villageHamlet}
                        </p>
                      </div>
                    </td>

                    {/* Age & DOB */}
                    <td className="px-4 py-4">
                      <div className="space-y-0.5">
                        <p className="font-bold text-slate-800">{child.age} years</p>
                        <p className="text-[11px] text-slate-500">DOB: {child.dateOfBirth}</p>
                        {child.birth?.birthWeight && (
                          <span className="text-[10px] text-slate-400 block">
                            Birth Wt: {child.birth.birthWeight} kg
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Growth & Anthropometry */}
                    <td className="px-4 py-4">
                      {child.latestGrowth ? (
                        <div className="space-y-0.5">
                          <p className="font-bold text-slate-800">
                            Weight: {child.latestGrowth.weightKg} kg
                          </p>
                          <p className="text-[11px] text-slate-500">
                            Ht: {child.latestGrowth.heightCm ? `${child.latestGrowth.heightCm} cm` : '--'} • MUAC: {child.latestGrowth.muacCm ? `${child.latestGrowth.muacCm} cm` : '--'}
                          </p>
                          <span className="text-[10px] text-teal-600 block">
                            Logged at {child.latestGrowth.ageMonths}m
                          </span>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">No growth measured</span>
                      )}
                    </td>

                    {/* Nutritional Triage */}
                    <td className="px-4 py-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border inline-block ${child.nutritionBadge}`}>
                        {child.nutritionGrade}
                      </span>
                    </td>

                    {/* Immunization */}
                    <td className="px-4 py-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-800">
                            {child.administeredCount} / {child.uipSchedule.length}
                          </span>
                          {child.overdueCount > 0 ? (
                            <span className="px-2 py-0.2 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-300">
                              {child.overdueCount} Overdue
                            </span>
                          ) : (
                            <span className="px-2 py-0.2 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                              Up to Date
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => {
                            setSelectedChildId(child.id);
                            setShowDetailModal(true);
                          }}
                          title="View Mamta Card & History"
                          className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => {
                            setSelectedChild(child);
                            setShowGrowthModal(true);
                          }}
                          title="Record Growth & MUAC"
                          className="p-1.5 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                        >
                          <Scale className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => {
                            setSelectedChild(child);
                            setTargetVaccine(child.uipSchedule.find(v => v.status === 'overdue') || child.uipSchedule[0]);
                            setShowVaxModal(true);
                          }}
                          title="Administer Vaccine"
                          className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <ShieldCheck className="w-4 h-4" />
                        </button>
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
      <ChildRegisterModal
        isOpen={showRegisterModal}
        onClose={() => setShowRegisterModal(false)}
        onRegistered={loadData}
        currentUser={currentUser}
      />

      <GrowthMeasurementModal
        isOpen={showGrowthModal}
        onClose={() => {
          setShowGrowthModal(false);
          setSelectedChild(null);
        }}
        child={selectedChild}
        onGrowthRecorded={loadData}
        currentUser={currentUser}
      />

      <ImmunizationModal
        isOpen={showVaxModal}
        onClose={() => {
          setShowVaxModal(false);
          setSelectedChild(null);
          setTargetVaccine(null);
        }}
        child={selectedChild}
        targetVaccine={targetVaccine}
        onImmunized={loadData}
        currentUser={currentUser}
      />

      <ChildDetailModal
        isOpen={showDetailModal}
        onClose={() => {
          setShowDetailModal(false);
          setSelectedChildId(null);
        }}
        childId={selectedChildId}
        onRecordUpdated={loadData}
        onOpenGrowthModal={(c) => {
          setSelectedChild(c);
          setShowGrowthModal(true);
        }}
        onOpenVaxModal={(c, vax) => {
          setSelectedChild(c);
          setTargetVaccine(vax);
          setShowVaxModal(true);
        }}
        currentUser={currentUser}
      />

    </div>
  );
}
