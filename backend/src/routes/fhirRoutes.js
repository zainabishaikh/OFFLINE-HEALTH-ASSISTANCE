import { Router } from 'express';
import { FHIRController } from '../controllers/fhirController.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';

const router = Router();

// Allow authenticated access with role checks
router.use(authenticate);

// 1. Dashboard Overview
router.get('/dashboard', authorize(['admin', 'asha', 'doctor']), FHIRController.getDashboardStats);

// 2. Patient Resource Mapping
router.get('/patient/:patientId', authorize(['admin', 'asha', 'doctor']), FHIRController.getPatientFHIR);
router.post('/patient/:patientId/generate', authorize(['admin', 'asha', 'doctor']), FHIRController.generatePatientFHIR);

// 3. Observations Mapping (LOINC)
router.get('/observations/:patientId', authorize(['admin', 'asha', 'doctor']), FHIRController.getPatientObservations);

// 4. Encounters Management
router.get('/encounters/:patientId', authorize(['admin', 'asha', 'doctor']), FHIRController.getPatientEncounters);

// 5. Medical DocumentReferences
router.get('/documents/:patientId', authorize(['admin', 'asha', 'doctor']), FHIRController.getPatientDocuments);

// 6. Bundle Generation
router.post('/bundle/generate', authorize(['admin', 'asha', 'doctor']), FHIRController.generateBundle);

// 7. Validation Service
router.post('/validate', authorize(['admin', 'asha', 'doctor']), FHIRController.validateResource);

// 8. Import Service
router.post('/import', authorize(['admin', 'asha', 'doctor']), FHIRController.importFHIR);

// 9. Consent Management
router.get('/consent/:patientId', authorize(['admin', 'asha', 'doctor']), FHIRController.getPatientConsent);
router.post('/consent', authorize(['admin', 'asha', 'doctor']), FHIRController.savePatientConsent);
router.put('/consent/:id/revoke', authorize(['admin', 'doctor']), FHIRController.revokePatientConsent);

// 10. Data Exchange & Transmission
router.post('/exchange', authorize(['admin', 'asha', 'doctor']), FHIRController.exchangeWithServer);
router.get('/exchange/history', authorize(['admin', 'asha', 'doctor']), FHIRController.getExchangeHistory);

// 11. Server Configuration
router.get('/server-config', authorize(['admin', 'doctor', 'asha']), FHIRController.getServerConfig);
router.post('/server-config', authorize(['admin']), FHIRController.saveServerConfig);

export default router;
