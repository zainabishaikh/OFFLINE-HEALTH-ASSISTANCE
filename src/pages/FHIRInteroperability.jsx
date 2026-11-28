import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../db/db';
import { FHIRService } from '../services/fhirService';
import { validateFHIRResource, VALID_LOINC_CODES } from '../utils/fhirValidator';
import {
  Layers,
  Activity,
  FileText,
  CheckCircle2,
  AlertTriangle,
  UploadCloud,
  Download,
  Search,
  Share2,
  ShieldCheck,
  Server,
  RefreshCw,
  Copy,
  FileCode,
  UserCheck,
  Eye,
  XCircle,
  ExternalLink,
  Lock,
  Unlock,
  Clock,
  Settings,
  Database,
  Network,
  ArrowRight,
  Sparkles,
  Info
} from 'lucide-react';

export default function FHIRInteroperability() {
  const { currentUser, isOnline } = useAuth();

  // Active Navigation Tab
  const [activeTab, setActiveTab] = useState('overview');

  // Loading & notification state
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  // Data states
  const [dashboardStats, setDashboardStats] = useState(null);
  const [patients, setPatients] = useState([]);
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null);

  // Tab 2: Patient Mapping
  const [patientFHIR, setPatientFHIR] = useState(null);
  const [patientValidation, setPatientValidation] = useState(null);

  // Tab 3: Observations
  const [observations, setObservations] = useState([]);
  const [observationReports, setObservationReports] = useState([]);

  // Tab 4: Encounters
  const [encounters, setEncounters] = useState([]);

  // Tab 5: Documents
  const [documents, setDocuments] = useState([]);

  // Tab 6: Bundle Export
  const [bundleData, setBundleData] = useState(null);
  const [bundleType, setBundleType] = useState('collection');
  const [bundleValidation, setBundleValidation] = useState(null);

  // Tab 7: Import
  const [importJsonText, setImportJsonText] = useState('');
  const [importResult, setImportResult] = useState(null);
  const [importPreview, setImportPreview] = useState(null);

  // Tab 8: Validation Playground
  const [validationInput, setValidationInput] = useState('');
  const [validationReport, setValidationReport] = useState(null);

  // Tab 9: Consents
  const [consents, setConsents] = useState([]);
  const [newConsentPurpose, setNewConsentPurpose] = useState('Primary Treatment and Care Continuum');
  const [newConsentCategory, setNewConsentCategory] = useState('all');

  // Tab 10: Server Config & Remote Exchange
  const [serverConfig, setServerConfig] = useState({
    serverName: 'HAPI FHIR R4 Public Sandbox',
    baseUrl: 'https://hapi.fhir.org/baseR4',
    authType: 'none',
    timeoutMs: 10000
  });
  const [exchangeLogs, setExchangeLogs] = useState([]);
  const [exchangeStatus, setExchangeStatus] = useState(null);

  // Load initial data
  useEffect(() => {
    loadDashboard();
    loadPatients();
    loadServerConfig();
    loadExchangeLogs();
  }, []);

  // When patient selection changes, load their data
  useEffect(() => {
    if (selectedPatientId) {
      loadPatientDetails(selectedPatientId);
    }
  }, [selectedPatientId]);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const res = await FHIRService.getDashboard();
      if (res && res.stats) {
        setDashboardStats(res.stats);
      }
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadPatients = async () => {
    try {
      const list = await db.patients.toArray();
      setPatients(list);
      if (list.length > 0 && !selectedPatientId) {
        setSelectedPatientId(list[0].patientId || list[0].id);
      }
    } catch (err) {
      console.error('Failed to load patients:', err);
    }
  };

  const loadPatientDetails = async (patientId) => {
    try {
      setLoading(true);
      const pat = await db.patients.where('patientId').equals(patientId).first() ||
                  await db.patients.get(patientId);
      setSelectedPatient(pat);

      // 1. Patient FHIR
      const patRes = await FHIRService.getPatientFHIR(patientId);
      setPatientFHIR(patRes.fhirResource);
      setPatientValidation(patRes.validation);

      // 2. Observations
      const obsRes = await FHIRService.getPatientObservations(patientId);
      setObservations(obsRes.observations || []);
      setObservationReports(obsRes.validationReports || []);

      // 3. Encounters
      const encRes = await FHIRService.getPatientEncounters(patientId);
      setEncounters(encRes.encounters || []);

      // 4. Documents
      const docRes = await FHIRService.getDocuments(patientId);
      setDocuments(docRes.documents || []);

      // 5. Consents
      const conRes = await FHIRService.getConsent(patientId);
      setConsents(conRes.consents || []);
    } catch (err) {
      console.error('Failed to load patient details:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadServerConfig = async () => {
    try {
      const res = await FHIRService.getServerConfig();
      if (res && res.config) setServerConfig(res.config);
    } catch (err) {
      console.error('Server config error:', err);
    }
  };

  const loadExchangeLogs = async () => {
    try {
      const res = await FHIRService.getExchangeHistory();
      if (res && res.logs) setExchangeLogs(res.logs);
    } catch (err) {
      console.error('Exchange logs error:', err);
    }
  };

  // Action: Generate Bundle
  const handleGenerateBundle = async () => {
    if (!selectedPatientId) return;
    try {
      setLoading(true);
      const res = await FHIRService.generateBundle({
        patientId: selectedPatientId,
        bundleType,
        includeObservations: true,
        includeEncounters: true,
        includeDocuments: true,
        includeConsents: true
      });
      setBundleData(res.bundle);
      setBundleValidation(res.validation);
      setMessage({ type: 'success', text: `Patient Bundle (${res.bundle.total} resources) generated and validated!` });
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  // Action: Run Validator
  const handleRunValidation = () => {
    try {
      if (!validationInput.trim()) {
        setMessage({ type: 'error', text: 'Please paste or type FHIR JSON to validate.' });
        return;
      }
      const parsed = JSON.parse(validationInput);
      const report = validateFHIRResource(parsed);
      setValidationReport(report);
      setMessage({
        type: report.valid ? 'success' : 'error',
        text: report.summary
      });
    } catch (err) {
      setValidationReport({
        valid: false,
        errorCount: 1,
        warningCount: 0,
        issues: [{
          severity: 'error',
          code: 'json-syntax-error',
          details: `JSON syntax error: ${err.message}`,
          location: 'JSON Parser'
        }]
      });
      setMessage({ type: 'error', text: 'Invalid JSON syntax.' });
    }
  };

  // Action: Import FHIR JSON
  const handleImportPreview = async () => {
    try {
      if (!importJsonText.trim()) {
        setMessage({ type: 'error', text: 'Please provide FHIR JSON text to parse.' });
        return;
      }
      const parsed = JSON.parse(importJsonText);
      setLoading(true);
      const res = await FHIRService.importFHIR(parsed, 'manual_paste.json', false);
      setImportPreview(res);
      setMessage({ type: 'info', text: res.message });
    } catch (err) {
      setMessage({ type: 'error', text: `Failed to parse FHIR JSON: ${err.message}` });
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmImport = async () => {
    try {
      const parsed = JSON.parse(importJsonText);
      setLoading(true);
      const res = await FHIRService.importFHIR(parsed, 'manual_paste.json', true);
      setImportResult(res);
      setImportPreview(null);
      setMessage({ type: 'success', text: res.message });
      await loadPatients();
      await loadDashboard();
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  // Action: Create Consent
  const handleCreateConsent = async () => {
    if (!selectedPatientId) return;
    try {
      setLoading(true);
      await FHIRService.saveConsent({
        patientId: selectedPatientId,
        consentStatus: 'active',
        purposeOfSharing: newConsentPurpose,
        permittedCategories: [newConsentCategory],
        recipient: 'Authorized Healthcare Entities'
      });
      await loadPatientDetails(selectedPatientId);
      setMessage({ type: 'success', text: 'FHIR Consent record created successfully!' });
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleRevokeConsent = async (consentId) => {
    try {
      setLoading(true);
      await FHIRService.revokeConsent(consentId);
      await loadPatientDetails(selectedPatientId);
      setMessage({ type: 'info', text: 'Consent revoked. External export restricted.' });
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  // Action: Remote Server Exchange Simulation / Dispatch
  const handleDispatchExchange = async () => {
    if (!patientFHIR) return;
    try {
      setLoading(true);
      const res = await FHIRService.exchangeWithServer(patientFHIR, 'create');
      setExchangeStatus(res);
      setMessage({ type: 'success', text: res.message });
      await loadExchangeLogs();
      await loadDashboard();
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  // Copy to clipboard helper
  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(typeof text === 'string' ? text : JSON.stringify(text, null, 2));
    setMessage({ type: 'info', text: 'Copied FHIR JSON to clipboard!' });
    setTimeout(() => setMessage(null), 3000);
  };

  // Download JSON helper
  const downloadJSON = (data, filename = 'fhir_resource.json') => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    setMessage({ type: 'success', text: `Downloaded ${filename}` });
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-teal-700 text-white flex items-center justify-center shadow-sm">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                FHIR Interoperability Centre
                <span className="text-xs px-2.5 py-0.5 rounded-full font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                  HL7 FHIR R4 (v4.0.1)
                </span>
              </h1>
              <p className="text-sm text-slate-500">
                Standardized healthcare record exchange, semantic validation & LOINC observation mapping.
              </p>
            </div>
          </div>
        </div>

        {/* Global Patient Selector & Refresh */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-sm">
            <Search className="w-4 h-4 text-slate-400" />
            <select
              value={selectedPatientId}
              onChange={(e) => setSelectedPatientId(e.target.value)}
              className="text-sm font-medium text-slate-700 bg-transparent focus:outline-none"
            >
              {patients.map((p) => (
                <option key={p.id || p.patientId} value={p.patientId || p.id}>
                  {p.name} ({p.patientId}) - {p.gender}, {p.age}y
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() => {
              loadDashboard();
              if (selectedPatientId) loadPatientDetails(selectedPatientId);
            }}
            disabled={loading}
            className="flex items-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-semibold transition"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-teal-600' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Alert / Notification banner */}
      {message && (
        <div className={`p-4 rounded-xl flex items-center justify-between text-sm transition-all border ${
          message.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' :
          message.type === 'error' ? 'bg-rose-50 text-rose-800 border-rose-200' :
          'bg-indigo-50 text-indigo-800 border-indigo-200'
        }`}>
          <div className="flex items-center gap-2">
            {message.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> :
             message.type === 'error' ? <AlertTriangle className="w-4 h-4" /> :
             <Info className="w-4 h-4" />}
            <span>{message.text}</span>
          </div>
          <button onClick={() => setMessage(null)} className="text-slate-400 hover:text-slate-600 font-bold ml-4">✕</button>
        </div>
      )}

      {/* Navigation Sub-Tabs */}
      <div className="flex overflow-x-auto gap-2 border-b border-slate-200 pb-2 scrollbar-none">
        {[
          { id: 'overview', label: 'Overview Dashboard', icon: Activity },
          { id: 'patient', label: 'Patient Mapping', icon: UserCheck },
          { id: 'observations', label: 'Observations (LOINC)', icon: Activity },
          { id: 'encounters', label: 'Encounters', icon: Clock },
          { id: 'documents', label: 'Documents', icon: FileText },
          { id: 'bundle', label: 'Bundle Export', icon: Download },
          { id: 'import', label: 'FHIR Import', icon: UploadCloud },
          { id: 'validator', label: 'Validation Engine', icon: ShieldCheck },
          { id: 'consent', label: 'Consent Management', icon: Lock },
          { id: 'exchange', label: 'Exchange & Server', icon: Server }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-gradient-to-r from-teal-600 to-indigo-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW DASHBOARD */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">FHIR Resources</span>
                <span className="p-2 rounded-lg bg-indigo-50 text-indigo-600"><Database className="w-4 h-4" /></span>
              </div>
              <p className="text-2xl font-bold text-slate-900 mt-2">{dashboardStats?.totalFHIRGenerated || 0}</p>
              <p className="text-xs text-slate-500 mt-1">Generated across all entities</p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Observations (LOINC)</span>
                <span className="p-2 rounded-lg bg-teal-50 text-teal-600"><Activity className="w-4 h-4" /></span>
              </div>
              <p className="text-2xl font-bold text-slate-900 mt-2">{dashboardStats?.observationResources || 0}</p>
              <p className="text-xs text-teal-600 mt-1">Vital Signs & Blood Glucose</p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Validated Resources</span>
                <span className="p-2 rounded-lg bg-emerald-50 text-emerald-600"><CheckCircle2 className="w-4 h-4" /></span>
              </div>
              <p className="text-2xl font-bold text-emerald-600 mt-2">{dashboardStats?.validatedResources || 0}</p>
              <p className="text-xs text-emerald-700 mt-1">100% FHIR R4 Compliant</p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Data Exchanges</span>
                <span className="p-2 rounded-lg bg-amber-50 text-amber-600"><Share2 className="w-4 h-4" /></span>
              </div>
              <p className="text-2xl font-bold text-slate-900 mt-2">
                {(dashboardStats?.importedResources || 0) + (dashboardStats?.exportedResources || 0)}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {dashboardStats?.importedResources || 0} In / {dashboardStats?.exportedResources || 0} Out
              </p>
            </div>
          </div>

          {/* Quick Action Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-gradient-to-br from-indigo-900 to-indigo-800 text-white p-5 rounded-2xl shadow-sm space-y-3">
              <div className="flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-indigo-300" />
                <h3 className="font-bold text-base">Patient FHIR Record</h3>
              </div>
              <p className="text-xs text-indigo-200">
                Generate, view, and validate the official HL7 FHIR Patient resource for {selectedPatient?.name || 'Selected Patient'}.
              </p>
              <button
                onClick={() => setActiveTab('patient')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white text-indigo-900 rounded-xl text-xs font-bold hover:bg-indigo-50 transition"
              >
                Inspect Patient JSON <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="bg-gradient-to-br from-teal-900 to-teal-800 text-white p-5 rounded-2xl shadow-sm space-y-3">
              <div className="flex items-center gap-2">
                <Download className="w-5 h-5 text-teal-300" />
                <h3 className="font-bold text-base">Patient-Centered Bundle</h3>
              </div>
              <p className="text-xs text-teal-200">
                Package Patient demographics, LOINC Observations, Encounters, and DocumentReferences into a valid FHIR Bundle.
              </p>
              <button
                onClick={() => {
                  setActiveTab('bundle');
                  handleGenerateBundle();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white text-teal-900 rounded-xl text-xs font-bold hover:bg-teal-50 transition"
              >
                Export Full Bundle <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white p-5 rounded-2xl shadow-sm space-y-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <h3 className="font-bold text-base">Resource Validation Tool</h3>
              </div>
              <p className="text-xs text-slate-300">
                Directly check any JSON payload against official FHIR R4 schema, mandatory fields, UCUM units, and LOINC codes.
              </p>
              <button
                onClick={() => setActiveTab('validator')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white text-slate-900 rounded-xl text-xs font-bold hover:bg-slate-100 transition"
              >
                Open Validator <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Recent Interoperability Activities */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Clock className="w-4 h-4 text-slate-400" />
                Recent Interoperability & Transmission Logs
              </h2>
              <span className="text-xs font-medium text-slate-500">{exchangeLogs.length} Records</span>
            </div>
            <div className="divide-y divide-slate-100">
              {exchangeLogs.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-sm">
                  No interoperability exchange operations logged yet.
                </div>
              ) : (
                exchangeLogs.slice(0, 5).map((log, idx) => (
                  <div key={log.id || idx} className="p-4 flex items-center justify-between text-xs hover:bg-slate-50 transition">
                    <div className="flex items-center gap-3">
                      <span className={`px-2 py-0.5 rounded font-bold uppercase text-[10px] ${
                        log.direction === 'inbound' ? 'bg-indigo-100 text-indigo-700' : 'bg-teal-100 text-teal-700'
                      }`}>
                        {log.direction || 'outbound'}
                      </span>
                      <div>
                        <p className="font-bold text-slate-800">{log.resourceType} ({log.operation})</p>
                        <p className="text-slate-400">{log.destination || 'Offline Health Internal Dispatch'}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`px-2 py-0.5 rounded-full font-semibold ${
                        log.status === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                      }`}>
                        {log.status}
                      </span>
                      <p className="text-slate-400 text-[10px] mt-1">
                        {log.timestamp ? new Date(log.timestamp).toLocaleTimeString() : 'Recent'}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PATIENT RESOURCE MAPPING */}
      {activeTab === 'patient' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Patient Overview Details */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h2 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-indigo-600" />
              Source Patient Demographics
            </h2>
            {selectedPatient ? (
              <div className="space-y-3 text-xs">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <p className="text-slate-500 font-medium">Internal Patient ID</p>
                  <p className="font-bold text-slate-900 text-sm">{selectedPatient.patientId}</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-2.5 bg-slate-50 rounded-xl">
                    <p className="text-slate-500">Full Name</p>
                    <p className="font-semibold text-slate-800">{selectedPatient.name}</p>
                  </div>
                  <div className="p-2.5 bg-slate-50 rounded-xl">
                    <p className="text-slate-500">Gender / Age</p>
                    <p className="font-semibold text-slate-800">{selectedPatient.gender}, {selectedPatient.age}y</p>
                  </div>
                </div>
                <div className="p-2.5 bg-slate-50 rounded-xl">
                  <p className="text-slate-500">Village / Hamlet</p>
                  <p className="font-semibold text-slate-800">{selectedPatient.villageHamlet || 'Rampur'}</p>
                </div>
                {selectedPatient.abhaId && (
                  <div className="p-2.5 bg-emerald-50 text-emerald-900 rounded-xl border border-emerald-100">
                    <p className="text-emerald-700 font-medium">ABHA Health ID</p>
                    <p className="font-bold">{selectedPatient.abhaId}</p>
                  </div>
                )}
                <div className="pt-2">
                  <button
                    onClick={() => handleDispatchExchange()}
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition"
                  >
                    <Server className="w-3.5 h-3.5" />
                    Transmit to Remote FHIR Server
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400">Select a patient from top dropdown</p>
            )}
          </div>

          {/* Generated FHIR R4 JSON Viewer */}
          <div className="lg:col-span-2 bg-slate-950 text-slate-200 p-5 rounded-2xl shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <FileCode className="w-4 h-4 text-emerald-400" />
                <span className="font-mono text-xs font-bold text-emerald-400">
                  FHIR R4 Patient JSON ({patientFHIR?.id || 'pat-demo'})
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => copyToClipboard(patientFHIR)}
                  className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs flex items-center gap-1.5 transition"
                >
                  <Copy className="w-3.5 h-3.5" /> Copy
                </button>
                <button
                  onClick={() => downloadJSON(patientFHIR, `FHIR_Patient_${selectedPatient?.patientId || 'patient'}.json`)}
                  className="px-2.5 py-1 bg-emerald-700 hover:bg-emerald-600 text-white rounded-lg text-xs flex items-center gap-1.5 transition"
                >
                  <Download className="w-3.5 h-3.5" /> Download
                </button>
              </div>
            </div>

            {/* Validation Badge */}
            {patientValidation && (
              <div className={`p-2.5 rounded-xl text-xs flex items-center gap-2 ${
                patientValidation.valid ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-800/40' : 'bg-rose-950/60 text-rose-300 border border-rose-800/40'
              }`}>
                {patientValidation.valid ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                <span>{patientValidation.summary}</span>
              </div>
            )}

            <pre className="text-[11px] font-mono overflow-x-auto max-h-[460px] p-3 bg-slate-900 rounded-xl text-emerald-300/90 leading-relaxed scrollbar-thin">
              {patientFHIR ? JSON.stringify(patientFHIR, null, 2) : '// Generating FHIR R4 Patient Resource...'}
            </pre>
          </div>
        </div>
      )}

      {/* TAB 3: OBSERVATIONS (LOINC MAPPING) */}
      {activeTab === 'observations' && (
        <div className="space-y-5">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Activity className="w-5 h-5 text-teal-600" />
                Standardized Observations for {selectedPatient?.name}
              </h2>
              <p className="text-xs text-slate-500">
                Mapped to international standard LOINC codes and UCUM unit definitions.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => downloadJSON(observations, `Observations_${selectedPatient?.patientId}.json`)}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" /> Export Observations JSON
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                    <th className="py-3 px-4">Observation Type</th>
                    <th className="py-3 px-4">LOINC Code</th>
                    <th className="py-3 px-4">Value / Components</th>
                    <th className="py-3 px-4">UCUM Unit</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">JSON</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {observations.map((obs, idx) => {
                    const loincCode = obs.code?.coding?.[0]?.code || 'N/A';
                    const loincName = obs.code?.text || obs.code?.coding?.[0]?.display;
                    return (
                      <tr key={obs.id || idx} className="hover:bg-slate-50 transition">
                        <td className="py-3 px-4 font-bold text-slate-900">{loincName}</td>
                        <td className="py-3 px-4">
                          <span className="font-mono px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 font-bold border border-indigo-100">
                            {loincCode}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-semibold text-slate-800">
                          {obs.component ? (
                            <div className="space-y-0.5">
                              {obs.component.map((c, i) => (
                                <p key={i}>
                                  {c.code?.text || 'Component'}: <span className="font-bold text-teal-700">{c.valueQuantity?.value}</span> {c.valueQuantity?.unit}
                                </p>
                              ))}
                            </div>
                          ) : (
                            <span className="text-teal-700 font-bold text-sm">
                              {obs.valueQuantity?.value ?? 'N/A'}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-600">
                          {obs.valueQuantity?.code || (obs.component ? 'mm[Hg]' : '-')}
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium">
                            {obs.category?.[0]?.coding?.[0]?.code || 'vital-signs'}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold">
                            {obs.status}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <button
                            onClick={() => copyToClipboard(obs)}
                            className="p-1 text-slate-400 hover:text-slate-700"
                            title="Copy JSON"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: ENCOUNTERS */}
      {activeTab === 'encounters' && (
        <div className="space-y-5">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <h2 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Clock className="w-5 h-5 text-indigo-600" />
                FHIR Encounters for {selectedPatient?.name}
              </h2>
              <p className="text-xs text-slate-500">
                Community health visits, home visits, and clinical assessments mapped to FHIR Encounter R4.
              </p>
            </div>
            <button
              onClick={() => downloadJSON(encounters, `Encounters_${selectedPatient?.patientId}.json`)}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Export Encounters JSON
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {encounters.map((enc, idx) => (
              <div key={enc.id || idx} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-xs font-bold text-indigo-600 font-mono">{enc.id}</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 uppercase">
                    {enc.status}
                  </span>
                </div>
                <div className="space-y-1.5 text-xs text-slate-700">
                  <p><span className="text-slate-400">Type:</span> <span className="font-bold">{enc.type?.[0]?.text}</span></p>
                  <p><span className="text-slate-400">Class:</span> <span className="font-semibold">{enc.class?.display} ({enc.class?.code})</span></p>
                  <p><span className="text-slate-400">Start Date:</span> {enc.period?.start ? new Date(enc.period.start).toLocaleString() : 'N/A'}</p>
                  <p><span className="text-slate-400">Provider:</span> {enc.serviceProvider?.display || 'Rampur Primary Health Centre'}</p>
                </div>
                <div className="pt-2 flex justify-end">
                  <button
                    onClick={() => copyToClipboard(enc)}
                    className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1"
                  >
                    <Copy className="w-3 h-3" /> Copy Encounter JSON
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: DOCUMENTS */}
      {activeTab === 'documents' && (
        <div className="space-y-5">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <h2 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <FileText className="w-5 h-5 text-indigo-600" />
                Medical DocumentReferences
              </h2>
              <p className="text-xs text-slate-500">
                Secure clinical documents, consultation summaries, and lab reports indexed in FHIR DocumentReference structure.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {documents.map((doc, idx) => (
              <div key={doc.id || idx} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-slate-500">{doc.id}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700">
                    {doc.mimeType || 'application/pdf'}
                  </span>
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">{doc.documentTitle}</h3>
                  <p className="text-xs text-slate-500 mt-1">Author: {doc.author || 'Primary Care Team'}</p>
                  <p className="text-xs text-slate-400">Created: {new Date(doc.createdDate || Date.now()).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <span className="text-xs text-slate-500">Size: {Math.round((doc.fileSize || 102400) / 1024)} KB</span>
                  <button
                    onClick={() => copyToClipboard(doc)}
                    className="px-3 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-semibold text-slate-700 flex items-center gap-1.5"
                  >
                    <FileCode className="w-3.5 h-3.5" /> View FHIR DocRef
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: BUNDLE EXPORT */}
      {activeTab === 'bundle' && (
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="font-bold text-slate-900 text-base flex items-center gap-2">
                  <Download className="w-5 h-5 text-teal-600" />
                  Patient-Centered FHIR Bundle Generator
                </h2>
                <p className="text-xs text-slate-500">
                  Consolidates Patient demographics, LOINC Observations, Encounters, and DocumentReferences into a single valid FHIR R4 Bundle.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <select
                  value={bundleType}
                  onChange={(e) => setBundleType(e.target.value)}
                  className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700"
                >
                  <option value="collection">Collection Bundle</option>
                  <option value="transaction">Transaction Bundle (POST)</option>
                  <option value="batch">Batch Bundle</option>
                </select>

                <button
                  onClick={handleGenerateBundle}
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Re-Generate Bundle
                </button>
              </div>
            </div>

            {/* Validation Feedback */}
            {bundleValidation && (
              <div className={`p-3 rounded-xl text-xs flex items-center justify-between ${
                bundleValidation.valid ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'
              }`}>
                <div className="flex items-center gap-2">
                  {bundleValidation.valid ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertTriangle className="w-4 h-4 text-rose-600" />}
                  <span className="font-semibold">{bundleValidation.summary}</span>
                </div>
                <span className="text-[11px] font-mono">Total Entries: {bundleData?.total || 0}</span>
              </div>
            )}
          </div>

          {/* Bundle JSON Preview */}
          {bundleData && (
            <div className="bg-slate-950 text-slate-200 p-5 rounded-2xl shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <span className="font-mono text-xs text-teal-400 font-bold">
                  FHIR R4 Bundle JSON ({bundleData.id}) - {bundleData.total} Resources
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => copyToClipboard(bundleData)}
                    className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs flex items-center gap-1.5"
                  >
                    <Copy className="w-3.5 h-3.5" /> Copy Bundle
                  </button>
                  <button
                    onClick={() => downloadJSON(bundleData, `FHIR_Bundle_${selectedPatient?.patientId}.json`)}
                    className="px-2.5 py-1 bg-teal-600 hover:bg-teal-500 text-white rounded-lg text-xs font-bold flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" /> Download Bundle JSON
                  </button>
                </div>
              </div>

              <pre className="text-[11px] font-mono overflow-x-auto max-h-[500px] p-3 bg-slate-900 rounded-xl text-teal-300/90 leading-relaxed scrollbar-thin">
                {JSON.stringify(bundleData, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}

      {/* TAB 7: FHIR IMPORT */}
      {activeTab === 'import' && (
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h2 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <UploadCloud className="w-5 h-5 text-indigo-600" />
              Upload & Import External FHIR JSON
            </h2>
            <p className="text-xs text-slate-500">
              Paste or upload external FHIR R4 JSON (Patient, Observation, or Bundle). System validates structure and checks for duplicate patient records before saving.
            </p>

            <textarea
              rows={8}
              value={importJsonText}
              onChange={(e) => setImportJsonText(e.target.value)}
              placeholder='Paste valid FHIR R4 JSON here... (e.g. { "resourceType": "Patient", "name": [{"text": "Suresh Gowda"}], ... })'
              className="w-full font-mono text-xs p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />

            <div className="flex items-center gap-3">
              <button
                onClick={handleImportPreview}
                disabled={loading}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition"
              >
                <Eye className="w-3.5 h-3.5" /> Validate & Preview Import
              </button>
              <button
                onClick={() => {
                  setImportJsonText(JSON.stringify({
                    resourceType: 'Patient',
                    id: 'pat-ext-999',
                    identifier: [{ system: 'http://offlinehealth.org', value: 'P-EXT-999' }],
                    name: [{ use: 'official', text: 'Chandrashekar Patil', family: 'Patil', given: ['Chandrashekar'] }],
                    gender: 'male',
                    birthDate: '1982-06-15',
                    address: [{ city: 'Mandya Rural Hamlet', state: 'Karnataka' }]
                  }, null, 2));
                }}
                className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold"
              >
                Load Sample External Patient
              </button>
            </div>
          </div>

          {/* Import Preview & Duplicate Detection */}
          {importPreview && (
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  Import Validation Summary
                </h3>
                <span className="text-xs font-bold text-slate-700">
                  Total Detected: {importPreview.results?.total || 0}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3 text-xs">
                <div className="p-3 bg-indigo-50 rounded-xl">
                  <p className="text-slate-500 font-medium">Patients</p>
                  <p className="text-lg font-bold text-indigo-700">{importPreview.results?.patients || 0}</p>
                </div>
                <div className="p-3 bg-amber-50 rounded-xl">
                  <p className="text-slate-500 font-medium">Duplicate Matches</p>
                  <p className="text-lg font-bold text-amber-700">{importPreview.results?.duplicates || 0}</p>
                </div>
                <div className="p-3 bg-emerald-50 rounded-xl">
                  <p className="text-slate-500 font-medium">Validation Status</p>
                  <p className="text-lg font-bold text-emerald-700">
                    {importPreview.validation?.valid ? 'PASSED' : 'ERRORS'}
                  </p>
                </div>
              </div>

              {/* Duplicate warnings list */}
              {importPreview.results?.details && (
                <div className="space-y-2">
                  {importPreview.results.details.map((item, idx) => (
                    <div key={idx} className={`p-3 rounded-xl text-xs flex items-center justify-between ${
                      item.status === 'duplicate_detected' ? 'bg-amber-50 text-amber-900 border border-amber-200' : 'bg-slate-50 text-slate-800'
                    }`}>
                      <div>
                        <span className="font-bold">{item.name || item.id}</span>
                        <p className="text-[11px] text-slate-500">{item.message || `Resource Type: ${item.resourceType}`}</p>
                      </div>
                      <span className="font-semibold uppercase text-[10px]">{item.status}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-2">
                <button
                  onClick={handleConfirmImport}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition"
                >
                  <CheckCircle2 className="w-4 h-4" /> Confirm & Import into Database
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 8: VALIDATION ENGINE */}
      {activeTab === 'validator' && (
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h2 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-indigo-600" />
              HL7 FHIR R4 Semantic Validation Engine
            </h2>
            <p className="text-xs text-slate-500">
              Validates schema integrity, data types, LOINC observation coding, UCUM measurement units, reference syntax, and ISO timestamps.
            </p>

            <textarea
              rows={8}
              value={validationInput}
              onChange={(e) => setValidationInput(e.target.value)}
              placeholder="Paste any FHIR R4 Resource JSON to test against the validator..."
              className="w-full font-mono text-xs p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />

            <div className="flex items-center gap-3">
              <button
                onClick={handleRunValidation}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition"
              >
                <ShieldCheck className="w-4 h-4" /> Validate Resource
              </button>
              <button
                onClick={() => {
                  setValidationInput(JSON.stringify(patientFHIR || { resourceType: 'Observation', status: 'final', code: { coding: [{ system: 'http://loinc.org', code: '85354-9' }] }, subject: { reference: 'Patient/pat-001' } }, null, 2));
                }}
                className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold"
              >
                Load Active Patient FHIR
              </button>
            </div>
          </div>

          {/* Validation Report */}
          {validationReport && (
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  {validationReport.valid ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  ) : (
                    <XCircle className="w-5 h-5 text-rose-600" />
                  )}
                  <h3 className="font-bold text-slate-900 text-sm">
                    {validationReport.summary}
                  </h3>
                </div>
                <div className="flex items-center gap-2 text-xs font-bold">
                  <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-700">Errors: {validationReport.errorCount}</span>
                  <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-700">Warnings: {validationReport.warningCount}</span>
                </div>
              </div>

              {validationReport.issues && validationReport.issues.length > 0 ? (
                <div className="space-y-2">
                  {validationReport.issues.map((issue, idx) => (
                    <div
                      key={idx}
                      className={`p-3 rounded-xl text-xs border ${
                        issue.severity === 'error'
                          ? 'bg-rose-50 border-rose-200 text-rose-900'
                          : 'bg-amber-50 border-amber-200 text-amber-900'
                      }`}
                    >
                      <div className="flex items-center justify-between font-bold">
                        <span className="uppercase text-[10px] tracking-wide font-extrabold">{issue.code}</span>
                        <span className="font-mono text-[11px]">{issue.location}</span>
                      </div>
                      <p className="mt-1 font-medium">{issue.details}</p>
                      {issue.fixSuggestion && (
                        <p className="mt-1 text-[11px] text-slate-600 italic">
                          💡 Suggestion: {issue.fixSuggestion}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 bg-emerald-50 rounded-xl text-emerald-800 text-xs font-medium">
                  Zero errors or warnings detected. All elements strictly conform to HL7 FHIR R4 specification.
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 9: CONSENT MANAGEMENT */}
      {activeTab === 'consent' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h2 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <Lock className="w-5 h-5 text-indigo-600" />
              Grant New FHIR Consent
            </h2>
            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-500 font-semibold block mb-1">Purpose of Sharing</label>
                <input
                  type="text"
                  value={newConsentPurpose}
                  onChange={(e) => setNewConsentPurpose(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="text-slate-500 font-semibold block mb-1">Permitted Care Categories</label>
                <select
                  value={newConsentCategory}
                  onChange={(e) => setNewConsentCategory(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-xl"
                >
                  <option value="all">All Clinical Categories</option>
                  <option value="vital-signs">Vital Signs Only</option>
                  <option value="maternal">Maternal & ANC Records Only</option>
                  <option value="child">Child Health & Immunizations Only</option>
                </select>
              </div>

              <button
                onClick={handleCreateConsent}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs shadow-sm transition"
              >
                Sign & Register Consent
              </button>
            </div>
          </div>

          <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h2 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Active & Historical FHIR Consents for {selectedPatient?.name}
            </h2>

            <div className="space-y-3">
              {consents.map((c, idx) => (
                <div key={c.id || idx} className="p-4 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded-full font-bold uppercase text-[10px] ${
                        c.consentStatus === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                      }`}>
                        {c.consentStatus}
                      </span>
                      <span className="font-bold text-slate-900">{c.purposeOfSharing}</span>
                    </div>
                    <p className="text-slate-500">Recipient: {c.recipient || 'All Licensed Providers'}</p>
                    <p className="text-slate-400 text-[11px]">Valid from {new Date(c.consentDate || Date.now()).toLocaleDateString()}</p>
                  </div>

                  {c.consentStatus === 'active' && (
                    <button
                      onClick={() => handleRevokeConsent(c.id)}
                      className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl font-bold"
                    >
                      Revoke Consent
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 10: EXCHANGE & SERVER */}
      {activeTab === 'exchange' && (
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h2 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <Server className="w-5 h-5 text-indigo-600" />
              Remote FHIR R4 Server Configuration
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="text-slate-500 font-semibold block mb-1">Server Name</label>
                <input
                  type="text"
                  value={serverConfig.serverName}
                  onChange={(e) => setServerConfig({ ...serverConfig, serverName: e.target.value })}
                  className="w-full p-2.5 border border-slate-200 rounded-xl"
                />
              </div>
              <div className="md:col-span-2">
                <label className="text-slate-500 font-semibold block mb-1">FHIR R4 Base URL</label>
                <input
                  type="text"
                  value={serverConfig.baseUrl}
                  onChange={(e) => setServerConfig({ ...serverConfig, baseUrl: e.target.value })}
                  className="w-full p-2.5 border border-slate-200 rounded-xl font-mono"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => {
                  FHIRService.saveServerConfig(serverConfig);
                  setMessage({ type: 'success', text: 'Server configuration saved successfully!' });
                }}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold"
              >
                Save Settings
              </button>

              <button
                onClick={handleDispatchExchange}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <Network className="w-3.5 h-3.5" /> Dispatch Active Patient to Server
              </button>
            </div>
          </div>

          {/* Exchange Logs Table */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm">Full Data Exchange & Audit Log</h3>
              <span className="text-xs text-slate-500">{exchangeLogs.length} events logged</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                    <th className="py-3 px-4">Exchange ID</th>
                    <th className="py-3 px-4">Direction</th>
                    <th className="py-3 px-4">Resource</th>
                    <th className="py-3 px-4">Operation</th>
                    <th className="py-3 px-4">Destination</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {exchangeLogs.map((log, idx) => (
                    <tr key={log.id || idx} className="hover:bg-slate-50 transition">
                      <td className="py-3 px-4 font-mono font-bold text-slate-800">{log.exchangeId || 'EXCH-01'}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          log.direction === 'inbound' ? 'bg-indigo-100 text-indigo-700' : 'bg-teal-100 text-teal-700'
                        }`}>
                          {log.direction}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-semibold">{log.resourceType}</td>
                      <td className="py-3 px-4 uppercase font-bold text-slate-600">{log.operation}</td>
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-500 max-w-[200px] truncate">{log.destination || 'Internal'}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded-full font-bold ${
                          log.status === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                        }`}>
                          {log.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-400">
                        {log.timestamp ? new Date(log.timestamp).toLocaleString() : 'Recent'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
