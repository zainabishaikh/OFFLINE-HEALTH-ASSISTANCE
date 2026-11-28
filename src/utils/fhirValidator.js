/**
 * Frontend HL7 FHIR R4 Validation Utility (Client-side & Offline)
 */

export const VALID_LOINC_CODES = {
  '85354-9': 'Blood pressure panel with all children optional',
  '8480-6': 'Systolic blood pressure',
  '8462-4': 'Diastolic blood pressure',
  '8867-4': 'Heart rate',
  '2708-6': 'Oxygen saturation in Arterial blood',
  '2339-0': 'Glucose [Mass/volume] in Blood',
  '8310-5': 'Body temperature',
  '9279-1': 'Respiratory rate',
  '29463-7': 'Body weight',
  '8302-2': 'Body height',
  '39156-5': 'Body mass index (BMI) [Ratio]',
  '11488-4': 'Consultation note'
};

export const VALID_GENDERS = ['male', 'female', 'other', 'unknown'];
export const VALID_OBSERVATION_STATUSES = ['registered', 'preliminary', 'final', 'amended', 'corrected', 'cancelled', 'entered-in-error', 'unknown'];

export function validateFHIRResource(resource) {
  const issues = [];

  if (!resource || typeof resource !== 'object') {
    return {
      valid: false,
      errorCount: 1,
      warningCount: 0,
      issues: [{
        severity: 'error',
        code: 'invalid-json',
        details: 'Input is not a valid JSON object',
        location: 'root',
        fixSuggestion: 'Provide a valid FHIR R4 JSON object with a resourceType'
      }]
    };
  }

  if (!resource.resourceType || typeof resource.resourceType !== 'string') {
    issues.push({
      severity: 'error',
      code: 'required-field-missing',
      details: 'Missing mandatory field "resourceType"',
      location: 'resourceType',
      fixSuggestion: 'Specify a standard FHIR resource type such as "Patient", "Observation", or "Bundle"'
    });
    return summarizeReport(issues);
  }

  switch (resource.resourceType) {
    case 'Patient':
      validatePatient(resource, issues);
      break;
    case 'Observation':
      validateObservation(resource, issues);
      break;
    case 'Encounter':
      validateEncounter(resource, issues);
      break;
    case 'DocumentReference':
      validateDocumentReference(resource, issues);
      break;
    case 'Consent':
      validateConsent(resource, issues);
      break;
    case 'Bundle':
      validateBundle(resource, issues);
      break;
    default:
      issues.push({
        severity: 'warning',
        code: 'unsupported-resource-type',
        details: `Resource type "${resource.resourceType}" is valid in FHIR R4 but not primary in rural interoperability profile.`,
        location: 'resourceType'
      });
  }

  return summarizeReport(issues);
}

function validatePatient(patient, issues) {
  if (!patient.name || !Array.isArray(patient.name) || patient.name.length === 0) {
    issues.push({
      severity: 'error',
      code: 'required-field-missing',
      details: 'Patient must have at least one name representation in name[] array',
      location: 'Patient.name',
      fixSuggestion: 'Add name: [{ use: "official", text: "..." }]'
    });
  }
  if (patient.gender && !VALID_GENDERS.includes(patient.gender.toLowerCase())) {
    issues.push({
      severity: 'error',
      code: 'invalid-code',
      details: `Invalid administrative gender "${patient.gender}". Must be one of: ${VALID_GENDERS.join(', ')}`,
      location: 'Patient.gender',
      fixSuggestion: 'Map gender to "male", "female", "other", or "unknown"'
    });
  }
}

function validateObservation(obs, issues) {
  if (!obs.status || !VALID_OBSERVATION_STATUSES.includes(obs.status)) {
    issues.push({
      severity: 'error',
      code: 'required-field-missing',
      details: 'Observation must contain a valid status (e.g. "final")',
      location: 'Observation.status',
      fixSuggestion: 'Set status: "final"'
    });
  }
  if (!obs.code || !obs.code.coding || obs.code.coding.length === 0) {
    issues.push({
      severity: 'error',
      code: 'required-field-missing',
      details: 'Observation must contain code.coding array with standard concept',
      location: 'Observation.code',
      fixSuggestion: 'Add coding with system "http://loinc.org" and LOINC code'
    });
  }
  if (!obs.subject || !obs.subject.reference) {
    issues.push({
      severity: 'error',
      code: 'required-field-missing',
      details: 'Observation must reference a Patient subject',
      location: 'Observation.subject.reference',
      fixSuggestion: 'Set subject.reference to "Patient/{id}"'
    });
  }
}

function validateEncounter(enc, issues) {
  if (!enc.status) {
    issues.push({
      severity: 'error',
      code: 'required-field-missing',
      details: 'Encounter must specify a status',
      location: 'Encounter.status'
    });
  }
  if (!enc.subject || !enc.subject.reference) {
    issues.push({
      severity: 'error',
      code: 'required-field-missing',
      details: 'Encounter must reference a subject (Patient)',
      location: 'Encounter.subject.reference'
    });
  }
}

function validateDocumentReference(doc, issues) {
  if (!doc.status) {
    issues.push({
      severity: 'error',
      code: 'required-field-missing',
      details: 'DocumentReference must specify status',
      location: 'DocumentReference.status'
    });
  }
  if (!doc.content || !Array.isArray(doc.content) || doc.content.length === 0) {
    issues.push({
      severity: 'error',
      code: 'required-field-missing',
      details: 'DocumentReference must contain content[] array with attachment details',
      location: 'DocumentReference.content'
    });
  }
}

function validateConsent(consent, issues) {
  if (!consent.status) {
    issues.push({
      severity: 'error',
      code: 'required-field-missing',
      details: 'Consent must specify status',
      location: 'Consent.status'
    });
  }
  if (!consent.patient || !consent.patient.reference) {
    issues.push({
      severity: 'error',
      code: 'required-field-missing',
      details: 'Consent must reference a patient',
      location: 'Consent.patient.reference'
    });
  }
}

function validateBundle(bundle, issues) {
  if (!bundle.type) {
    issues.push({
      severity: 'error',
      code: 'required-field-missing',
      details: 'Bundle must specify a type ("collection", "transaction")',
      location: 'Bundle.type'
    });
  }
  if (!bundle.entry || !Array.isArray(bundle.entry)) {
    issues.push({
      severity: 'warning',
      code: 'empty-bundle',
      details: 'Bundle has no entries array',
      location: 'Bundle.entry'
    });
  }
}

function summarizeReport(issues) {
  const errors = issues.filter(i => i.severity === 'error');
  const warnings = issues.filter(i => i.severity === 'warning');

  return {
    valid: errors.length === 0,
    validatorVersion: 'HL7 FHIR R4 Validator v4.0.1 (Offline Health Interop Engine)',
    standardSpecification: 'http://hl7.org/fhir/R4/',
    errorCount: errors.length,
    warningCount: warnings.length,
    issueCount: issues.length,
    issues: issues,
    summary: errors.length === 0
      ? `Validation passed successfully (${warnings.length} warnings)`
      : `Validation failed with ${errors.length} fatal errors and ${warnings.length} warnings`
  };
}

export default {
  validateFHIRResource,
  VALID_LOINC_CODES,
  VALID_GENDERS,
  VALID_OBSERVATION_STATUSES
};
