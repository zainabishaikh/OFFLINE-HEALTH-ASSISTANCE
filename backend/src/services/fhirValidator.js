/**
 * Dedicated HL7 FHIR R4 (v4.0.1) Validation Engine
 * Performs deep semantic, structural, reference, and terminology validation
 */

// Official Standard LOINC Codes used in Rural & Primary Healthcare
export const VALID_LOINC_CODES = {
  '85354-9': { name: 'Blood pressure panel with all children optional', system: 'http://loinc.org' },
  '8480-6': { name: 'Systolic blood pressure', system: 'http://loinc.org' },
  '8462-4': { name: 'Diastolic blood pressure', system: 'http://loinc.org' },
  '8867-4': { name: 'Heart rate', system: 'http://loinc.org' },
  '2708-6': { name: 'Oxygen saturation in Arterial blood', system: 'http://loinc.org' },
  '59408-5': { name: 'Oxygen saturation in Arterial blood by Pulse oximetry', system: 'http://loinc.org' },
  '2339-0': { name: 'Glucose [Mass/volume] in Blood', system: 'http://loinc.org' },
  '8310-5': { name: 'Body temperature', system: 'http://loinc.org' },
  '9279-1': { name: 'Respiratory rate', system: 'http://loinc.org' },
  '29463-7': { name: 'Body weight', system: 'http://loinc.org' },
  '8302-2': { name: 'Body height', system: 'http://loinc.org' },
  '39156-5': { name: 'Body mass index (BMI) [Ratio]', system: 'http://loinc.org' },
  '56072-2': { name: 'Circumference Mid upper arm', system: 'http://loinc.org' },
  '718-7': { name: 'Hemoglobin [Mass/volume] in Blood', system: 'http://loinc.org' },
  '11488-4': { name: 'Consultation note', system: 'http://loinc.org' }
};

// UCUM Valid Units
export const VALID_UCUM_CODES = ['mm[Hg]', '/min', '%', 'mg/dL', 'Cel', 'kg', 'cm', 'kg/m2', 'g/dL'];

// Standard Administrative Gender
export const VALID_GENDERS = ['male', 'female', 'other', 'unknown'];

// Standard Observation Statuses
export const VALID_OBSERVATION_STATUSES = [
  'registered', 'preliminary', 'final', 'amended', 'corrected', 'cancelled', 'entered-in-error', 'unknown'
];

// ISO 8601 Date regex
const ISO_DATE_REGEX = /^\d{4}(-\d{2}(-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|([+-]\d{2}:\d{2}))?)?)?)?$/;

/**
 * Main Validator Function
 * @param {Object} resource - Any FHIR JSON object or Bundle
 * @returns {Object} validationReport
 */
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

  // 1. Check resourceType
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

  // 2. Validate based on specific Resource Type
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
        details: `Resource type "${resource.resourceType}" is valid in FHIR R4 but not primary in this rural interoperability profile.`,
        location: 'resourceType',
        fixSuggestion: 'Profile focuses on Patient, Observation, Encounter, DocumentReference, Consent, and Bundle'
      });
  }

  return summarizeReport(issues);
}

/**
 * Validate FHIR Patient Resource
 */
function validatePatient(patient, issues, path = 'Patient') {
  if (!patient.id) {
    issues.push({
      severity: 'warning',
      code: 'missing-id',
      details: 'Resource lacks a logical id',
      location: `${path}.id`,
      fixSuggestion: 'Assign an alphanumeric identifier, e.g. "pat-001"'
    });
  }

  // Name validation
  if (!patient.name || !Array.isArray(patient.name) || patient.name.length === 0) {
    issues.push({
      severity: 'error',
      code: 'required-field-missing',
      details: 'Patient must have at least one name representation in name[] array',
      location: `${path}.name`,
      fixSuggestion: 'Add { "use": "official", "text": "Patient Name", "given": ["Firstname"] }'
    });
  } else {
    patient.name.forEach((n, idx) => {
      if (!n.text && (!n.given || n.given.length === 0) && !n.family) {
        issues.push({
          severity: 'error',
          code: 'invalid-name-element',
          details: `Patient.name[${idx}] must provide either text, given, or family`,
          location: `${path}.name[${idx}]`,
          fixSuggestion: 'Include full name in "text" or provide "given" array'
        });
      }
    });
  }

  // Gender validation
  if (patient.gender && !VALID_GENDERS.includes(patient.gender.toLowerCase())) {
    issues.push({
      severity: 'error',
      code: 'invalid-code',
      details: `Invalid administrative gender "${patient.gender}". Must be one of: ${VALID_GENDERS.join(', ')}`,
      location: `${path}.gender`,
      fixSuggestion: 'Map gender to "male", "female", "other", or "unknown"'
    });
  }

  // BirthDate validation
  if (patient.birthDate) {
    if (!/^\d{4}(-\d{2}(-\d{2})?)?$/.test(patient.birthDate)) {
      issues.push({
        severity: 'error',
        code: 'invalid-date-format',
        details: `BirthDate "${patient.birthDate}" does not conform to FHIR date format (YYYY, YYYY-MM, or YYYY-MM-DD)`,
        location: `${path}.birthDate`,
        fixSuggestion: 'Format birthDate as YYYY-MM-DD'
      });
    }
  }

  // Identifiers
  if (patient.identifier && Array.isArray(patient.identifier)) {
    patient.identifier.forEach((ident, idx) => {
      if (!ident.value) {
        issues.push({
          severity: 'warning',
          code: 'empty-identifier-value',
          details: `Patient.identifier[${idx}] has an empty or missing value`,
          location: `${path}.identifier[${idx}].value`,
          fixSuggestion: 'Provide a valid identifier string'
        });
      }
    });
  }
}

/**
 * Validate FHIR Observation Resource
 */
function validateObservation(obs, issues, path = 'Observation') {
  // Status check
  if (!obs.status) {
    issues.push({
      severity: 'error',
      code: 'required-field-missing',
      details: 'Missing mandatory field "status"',
      location: `${path}.status`,
      fixSuggestion: 'Set status to "final" or another valid observation code'
    });
  } else if (!VALID_OBSERVATION_STATUSES.includes(obs.status)) {
    issues.push({
      severity: 'error',
      code: 'invalid-code',
      details: `Observation.status "${obs.status}" is not a valid FHIR R4 observation status`,
      location: `${path}.status`,
      fixSuggestion: `Choose from: ${VALID_OBSERVATION_STATUSES.join(', ')}`
    });
  }

  // Code check
  if (!obs.code || !obs.code.coding || !Array.isArray(obs.code.coding) || obs.code.coding.length === 0) {
    issues.push({
      severity: 'error',
      code: 'required-field-missing',
      details: 'Observation must contain a code element with at least one coding',
      location: `${path}.code`,
      fixSuggestion: 'Add standard LOINC code coding: { system: "http://loinc.org", code: "85354-9", display: "..." }'
    });
  } else {
    obs.code.coding.forEach((c, idx) => {
      if (c.system === 'http://loinc.org' && c.code) {
        if (!VALID_LOINC_CODES[c.code]) {
          issues.push({
            severity: 'warning',
            code: 'unrecognized-loinc',
            details: `LOINC code "${c.code}" is not in the rural health standard verified vocabulary`,
            location: `${path}.code.coding[${idx}].code`,
            fixSuggestion: 'Verify code against LOINC official database'
          });
        }
      }
    });
  }

  // Subject check
  if (!obs.subject || !obs.subject.reference) {
    issues.push({
      severity: 'error',
      code: 'required-field-missing',
      details: 'Observation must reference a subject (Patient)',
      location: `${path}.subject.reference`,
      fixSuggestion: 'Set subject.reference to "Patient/{id}"'
    });
  } else if (!/^Patient\/[A-Za-z0-9\-_.]+$/.test(obs.subject.reference) && !obs.subject.reference.startsWith('urn:uuid:')) {
    issues.push({
      severity: 'warning',
      code: 'reference-syntax',
      details: `Observation.subject.reference "${obs.subject.reference}" should follow "Patient/[id]" or "urn:uuid:[id]" format`,
      location: `${path}.subject.reference`,
      fixSuggestion: 'Ensure reference prefix is "Patient/"'
    });
  }

  // ValueQuantity or Component check
  if (!obs.valueQuantity && (!obs.component || obs.component.length === 0)) {
    issues.push({
      severity: 'warning',
      code: 'missing-value',
      details: 'Observation has neither a valueQuantity nor components with values',
      location: `${path}`,
      fixSuggestion: 'Provide a valueQuantity with value/unit or add components'
    });
  }

  // Validate valueQuantity if present
  if (obs.valueQuantity) {
    if (typeof obs.valueQuantity.value !== 'number') {
      issues.push({
        severity: 'error',
        code: 'invalid-data-type',
        details: 'Observation.valueQuantity.value must be numeric',
        location: `${path}.valueQuantity.value`,
        fixSuggestion: 'Convert value to a valid number (e.g. 120, 98.6)'
      });
    }
    if (obs.valueQuantity.code && !VALID_UCUM_CODES.includes(obs.valueQuantity.code)) {
      issues.push({
        severity: 'warning',
        code: 'non-standard-ucum',
        details: `Unit code "${obs.valueQuantity.code}" is not in the standard UCUM list`,
        location: `${path}.valueQuantity.code`,
        fixSuggestion: `Recommended UCUM codes: ${VALID_UCUM_CODES.join(', ')}`
      });
    }
  }

  // Validate components (e.g. Blood Pressure)
  if (obs.component && Array.isArray(obs.component)) {
    obs.component.forEach((comp, idx) => {
      if (!comp.code || !comp.valueQuantity) {
        issues.push({
          severity: 'error',
          code: 'invalid-component',
          details: `Component[${idx}] requires both code and valueQuantity`,
          location: `${path}.component[${idx}]`,
          fixSuggestion: 'Ensure each component has a valid LOINC code and numeric valueQuantity'
        });
      }
    });
  }
}

/**
 * Validate FHIR Encounter Resource
 */
function validateEncounter(enc, issues, path = 'Encounter') {
  if (!enc.status) {
    issues.push({
      severity: 'error',
      code: 'required-field-missing',
      details: 'Missing mandatory field "status"',
      location: `${path}.status`,
      fixSuggestion: 'Set status to "finished", "in-progress", or "planned"'
    });
  }
  if (!enc.class || !enc.class.code) {
    issues.push({
      severity: 'error',
      code: 'required-field-missing',
      details: 'Missing mandatory field "class" with a valid ActCode (e.g. AMB, HH)',
      location: `${path}.class`,
      fixSuggestion: 'Provide class: { system: "http://terminology.hl7.org/CodeSystem/v3-ActCode", code: "AMB" }'
    });
  }
  if (!enc.subject || !enc.subject.reference) {
    issues.push({
      severity: 'error',
      code: 'required-field-missing',
      details: 'Encounter must reference a subject (Patient)',
      location: `${path}.subject.reference`,
      fixSuggestion: 'Set subject.reference to "Patient/{id}"'
    });
  }
}

/**
 * Validate FHIR DocumentReference Resource
 */
function validateDocumentReference(doc, issues, path = 'DocumentReference') {
  if (!doc.status) {
    issues.push({
      severity: 'error',
      code: 'required-field-missing',
      details: 'Missing mandatory field "status"',
      location: `${path}.status`,
      fixSuggestion: 'Set status to "current"'
    });
  }
  if (!doc.content || !Array.isArray(doc.content) || doc.content.length === 0) {
    issues.push({
      severity: 'error',
      code: 'required-field-missing',
      details: 'DocumentReference must contain a content[] array with attachment details',
      location: `${path}.content`,
      fixSuggestion: 'Add content: [{ attachment: { contentType: "application/pdf", url: "..." } }]'
    });
  } else {
    doc.content.forEach((c, idx) => {
      if (!c.attachment || !c.attachment.contentType) {
        issues.push({
          severity: 'error',
          code: 'invalid-attachment',
          details: `DocumentReference.content[${idx}].attachment must specify contentType`,
          location: `${path}.content[${idx}].attachment.contentType`,
          fixSuggestion: 'Specify MIME type such as "application/pdf" or "image/jpeg"'
        });
      }
    });
  }
}

/**
 * Validate FHIR Consent Resource
 */
function validateConsent(consent, issues, path = 'Consent') {
  if (!consent.status) {
    issues.push({
      severity: 'error',
      code: 'required-field-missing',
      details: 'Missing mandatory field "status"',
      location: `${path}.status`,
      fixSuggestion: 'Set status to "active", "inactive", or "rejected"'
    });
  }
  if (!consent.scope) {
    issues.push({
      severity: 'error',
      code: 'required-field-missing',
      details: 'Missing mandatory field "scope"',
      location: `${path}.scope`,
      fixSuggestion: 'Set scope with code "patient-privacy"'
    });
  }
  if (!consent.patient || !consent.patient.reference) {
    issues.push({
      severity: 'error',
      code: 'required-field-missing',
      details: 'Consent must reference a patient',
      location: `${path}.patient.reference`,
      fixSuggestion: 'Set patient.reference to "Patient/{id}"'
    });
  }
}

/**
 * Validate FHIR Bundle Resource
 */
function validateBundle(bundle, issues, path = 'Bundle') {
  if (!bundle.type) {
    issues.push({
      severity: 'error',
      code: 'required-field-missing',
      details: 'Bundle must specify a type (e.g. "collection", "transaction", "batch")',
      location: `${path}.type`,
      fixSuggestion: 'Set type to "collection"'
    });
  }
  if (!bundle.entry || !Array.isArray(bundle.entry)) {
    issues.push({
      severity: 'warning',
      code: 'empty-bundle',
      details: 'Bundle has no entries array',
      location: `${path}.entry`,
      fixSuggestion: 'Add an entry[] array containing FHIR resources'
    });
  } else {
    bundle.entry.forEach((entry, idx) => {
      if (!entry.resource) {
        issues.push({
          severity: 'error',
          code: 'missing-bundle-entry-resource',
          details: `Bundle.entry[${idx}] lacks a resource object`,
          location: `${path}.entry[${idx}].resource`,
          fixSuggestion: 'Ensure every entry has a valid FHIR resource'
        });
      } else {
        // Recursively validate each inner resource
        const innerType = entry.resource.resourceType;
        if (innerType === 'Patient') validatePatient(entry.resource, issues, `${path}.entry[${idx}].Patient`);
        else if (innerType === 'Observation') validateObservation(entry.resource, issues, `${path}.entry[${idx}].Observation`);
        else if (innerType === 'Encounter') validateEncounter(entry.resource, issues, `${path}.entry[${idx}].Encounter`);
        else if (innerType === 'DocumentReference') validateDocumentReference(entry.resource, issues, `${path}.entry[${idx}].DocumentReference`);
        else if (innerType === 'Consent') validateConsent(entry.resource, issues, `${path}.entry[${idx}].Consent`);
      }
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
      ? `Validation passed successfully (${warnings.length} informational warnings)`
      : `Validation failed with ${errors.length} fatal compliance errors and ${warnings.length} warnings`
  };
}

export default {
  validateFHIRResource,
  VALID_LOINC_CODES,
  VALID_UCUM_CODES,
  VALID_GENDERS,
  VALID_OBSERVATION_STATUSES
};
