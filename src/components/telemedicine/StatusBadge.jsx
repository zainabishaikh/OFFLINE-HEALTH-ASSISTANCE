import React from 'react';
import { WifiOff, CheckCircle2, AlertCircle, Clock } from 'lucide-react';

const STATUS_STYLES = {
  draft: 'bg-slate-100 text-slate-700 border-slate-200',
  queued_offline: 'bg-amber-100 text-amber-800 border-amber-300',
  submitted: 'bg-blue-100 text-blue-800 border-blue-200',
  awaiting_doctor: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  accepted: 'bg-teal-100 text-teal-800 border-teal-200',
  in_progress: 'bg-cyan-100 text-cyan-800 border-cyan-200',
  response_available: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  completed: 'bg-emerald-700 text-white border-emerald-700',
  cancelled: 'bg-slate-200 text-slate-600 border-slate-300',
  failed_submission: 'bg-rose-100 text-rose-800 border-rose-300',
  rejected: 'bg-rose-100 text-rose-800 border-rose-300'
};

const PRIORITY_STYLES = {
  routine: 'bg-slate-100 text-slate-700 border-slate-200',
  priority_review: 'bg-amber-100 text-amber-800 border-amber-300',
  urgent_clinical_review: 'bg-rose-600 text-white border-rose-600'
};

export function ConsultationStatusBadge({ status }) {
  const label = (status || 'draft').replace(/_/g, ' ');
  const cls = STATUS_STYLES[status] || STATUS_STYLES.draft;
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border capitalize ${cls}`}>
      {label}
    </span>
  );
}

export function ConsultationPriorityBadge({ priority }) {
  const label = (priority || 'routine').replace(/_/g, ' ');
  const cls = PRIORITY_STYLES[priority] || PRIORITY_STYLES.routine;
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border capitalize ${cls}`}>
      {label}
    </span>
  );
}

export function SyncStateBadge({ syncStatus }) {
  if (syncStatus === 'synced') {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
        <CheckCircle2 className="w-3 h-3" /> Server Confirmed
      </span>
    );
  }
  if (syncStatus === 'failed') {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-full">
        <AlertCircle className="w-3 h-3" /> Sync Failed
      </span>
    );
  }
  if (syncStatus === 'local_only') {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-full">
        <Clock className="w-3 h-3" /> Local Draft
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
      <WifiOff className="w-3 h-3" /> Local Queue (Unsent)
    </span>
  );
}
