import mongoose from 'mongoose';
import { ENV } from './environment.js';

let isConnected = false;
let isInMemoryFallback = false;

// Embedded in-memory document store for zero-dependency standalone execution
const memoryStore = {
  users: new Map(),
  facilities: new Map(),
  patients: new Map(),
  healthAssessments: new Map(),
  maternalRecords: new Map(),
  antenatalVisits: new Map(),
  childRecords: new Map(),
  growthRecords: new Map(),
  immunizations: new Map(),
  chronicConditions: new Map(),
  referrals: new Map(),
  followUps: new Map(),
  knowledgeArticles: new Map(),
  syncOperations: new Map(),
  auditLogs: new Map(),
  // FHIR Interoperability Stores
  fhirResourceMappings: new Map(),
  fhirExchangeLogs: new Map(),
  fhirValidationRecords: new Map(),
  fhirConsentRecords: new Map(),
  fhirDocuments: new Map(),
  fhirImportJobs: new Map(),
  fhirExportJobs: new Map(),
  fhirServerConfigs: new Map(),
  // HealthMate AI Chatbot Stores
  chatConversations: new Map(),
  chatMessages: new Map(),
  chatFeedback: new Map(),
  chatUsageLogs: new Map(),
  knowledgeDocuments: new Map()
};

export async function connectDatabase() {
  if (isConnected) return;

  try {
    console.log(`[DB] Attempting connection to MongoDB at ${ENV.MONGODB_URI}...`);
    // Connect with a short timeout to prevent blocking if mongod daemon is not running locally
    await mongoose.connect(ENV.MONGODB_URI, {
      serverSelectionTimeoutMS: 2000,
      connectTimeoutMS: 2000
    });
    isConnected = true;
    isInMemoryFallback = false;
    console.log('[DB] Connected to MongoDB cluster successfully.');
  } catch (err) {
    console.warn(`[DB] External MongoDB server not detected (${err.message}).`);
    console.log('[DB] Initializing embedded high-performance document engine for standalone local execution.');
    isConnected = true;
    isInMemoryFallback = true;
  }
}

export function getDatabaseStatus() {
  return {
    isConnected,
    isInMemoryFallback,
    engine: isInMemoryFallback ? 'Embedded Memory Engine (Offline Health Central)' : 'MongoDB Mongoose Driver',
    uri: ENV.MONGODB_URI
  };
}

export { memoryStore };
