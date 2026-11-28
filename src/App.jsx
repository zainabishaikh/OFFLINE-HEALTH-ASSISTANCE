import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { TelemedicineService } from './services/telemedicineService';
import AppLayout from './components/layout/AppLayout';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Patients from './pages/Patients';
import SyncCenter from './pages/SyncCenter';
import KnowledgeCenter from './pages/KnowledgeCenter';
import HealthAssistant from './pages/HealthAssistant';
import Assessments from './pages/Assessments';
import Maternal from './pages/Maternal';
import Child from './pages/Child';
import Chronic from './pages/Chronic';
import Referrals from './pages/Referrals';
import FollowUps from './pages/FollowUps';
import Reports from './pages/Reports';
import TelemedicineDashboard from './pages/telemedicine/TelemedicineDashboard';
import NewConsultation from './pages/telemedicine/NewConsultation';
import ConsultationRequests from './pages/telemedicine/ConsultationRequests';
import ConsultationDetail from './pages/telemedicine/ConsultationDetail';
import DoctorWorkspace from './pages/telemedicine/DoctorWorkspace';
import ConsultationMessages from './pages/telemedicine/ConsultationMessages';
import MedicalDocumentSharing from './pages/telemedicine/MedicalDocumentSharing';
import ConsultationHistory from './pages/telemedicine/ConsultationHistory';
import OfflineQueue from './pages/telemedicine/OfflineQueue';
import TelemedicineSettings from './pages/telemedicine/TelemedicineSettings';

export default function App() {
  const { currentUser } = useAuth();

  useEffect(() => {
    const cleanup = TelemedicineService.initAutoSync(() => currentUser);
    return cleanup;
  }, [currentUser?.id]);

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<AppLayout />}>
        <Route index element={<Dashboard />} />
        
        <Route path="patients" element={<Patients />} />
        <Route path="assistant" element={<HealthAssistant />} />
        <Route path="sync" element={<SyncCenter />} />
        <Route path="knowledge" element={<KnowledgeCenter />} />

        <Route path="assessments" element={<Assessments />} />
        <Route path="maternal" element={<Maternal />} />
        <Route path="child" element={<Child />} />
        <Route path="chronic" element={<Chronic />} />
        <Route path="referrals" element={<Referrals />} />
        <Route path="follow-ups" element={<FollowUps />} />
        <Route path="reports" element={<Reports />} />

        {/* Offline Telemedicine Module */}
        <Route path="telemedicine" element={<TelemedicineDashboard />} />
        <Route path="telemedicine/new" element={<NewConsultation />} />
        <Route path="telemedicine/new/:draftId" element={<NewConsultation />} />
        <Route path="telemedicine/requests" element={<ConsultationRequests />} />
        <Route path="telemedicine/consultations/:id" element={<ConsultationDetail />} />
        <Route path="telemedicine/doctor" element={<DoctorWorkspace />} />
        <Route path="telemedicine/messages" element={<ConsultationMessages />} />
        <Route path="telemedicine/documents" element={<MedicalDocumentSharing />} />
        <Route path="telemedicine/history" element={<ConsultationHistory />} />
        <Route path="telemedicine/offline-queue" element={<OfflineQueue />} />
        <Route path="telemedicine/settings" element={<TelemedicineSettings />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
