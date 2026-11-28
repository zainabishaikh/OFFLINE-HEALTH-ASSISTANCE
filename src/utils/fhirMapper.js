/**
 * Frontend Offline-First HL7 FHIR R4 Mapping Utilities
 */

function parseNames(fullName = '') {
  const parts = (fullName || 'Unknown Patient').trim().split(/\s+/);
  if (parts.length === 1) {
    return { given: [parts[0]], family: '' };
  }
  const family = parts.pop();
  return { given: parts, family };
}

function calculateBirthDate(dateOfBirth, age) {
  if (dateOfBirth && /^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth)) {
    return dateOfBirth;
  }
  if (age && !isNaN(age)) {
    const estimatedYear = new Date().getFullYear() - parseInt(age, 10);
    return `${estimatedYear}-01-01`;
  }
  return '1990-01-01';
}

export function patientToFHIR(patient) {
  if (!patient) throw new Error('Patient record is required for FHIR conversion');

  const fhirId = `pat-${patient.patientId || patient.id}`;
  const { given, family } = parseNames(patient.name);
  const birthDate = calculateBirthDate(patient.dateOfBirth, patient.age);

  let gender = 'unknown';
  if (patient.gender) {
    const g = patient.gender.toLowerCase();
    if (g === 'female' || g === 'f') gender = 'female';
    else if (g === 'male' || g === 'm') gender = 'male';
    else if (g === 'other') gender = 'other';
  }

  const identifiers = [
    {
      use: 'official',
      type: {
        coding: [{
          system: 'http://terminology.hl7.org/CodeSystem/v2-0203',
          code: 'MR',
          display: 'Medical Record Number'
        }]
      },
      system: 'http://offlinehealth.org/fhir/patient-id',
      value: patient.patientId || patient.id
    }
  ];

  if (patient.abhaId) {
    identifiers.push({
      use: 'secondary',
      type: {
        coding: [{
          system: 'https://healthid.ndhm.gov.in',
          code: 'ABHA',
          display: 'Ayushman Bharat Health Account'
        }]
      },
      system: 'https://healthid.ndhm.gov.in',
      value: patient.abhaId
    });
  }

  if (patient.aadhaarLast4) {
    identifiers.push({
      use: 'secondary',
      system: 'http://uidai.gov.in/aadhaar',
      value: `XXXX-XXXX-${patient.aadhaarLast4}`
    });
  }

  const resource = {
    resourceType: 'Patient',
    id: fhirId,
    meta: {
      versionId: String(patient.version || 1),
      lastUpdated: new Date(patient.updatedAt || Date.now()).toISOString(),
      profile: ['http://hl7.org/fhir/StructureDefinition/Patient']
    },
    identifier: identifiers,
    active: !patient.isDeleted,
    name: [
      {
        use: 'official',
        text: patient.name || 'Unnamed Patient',
        family: family || undefined,
        given: given
      }
    ],
    telecom: patient.contactNumber ? [
      {
        system: 'phone',
        value: patient.contactNumber,
        use: 'mobile'
      }
    ] : [],
    gender: gender,
    birthDate: birthDate,
    address: [
      {
        use: 'home',
        line: [patient.houseNumber, patient.wardNumber].filter(Boolean),
        city: patient.villageHamlet || 'Rural Community',
        district: patient.district || 'Mandya District',
        state: 'Karnataka',
        postalCode: '571401',
        country: 'IND'
      }
    ],
    managingOrganization: {
      reference: 'Organization/org-facility-001',
      display: patient.facilityId || 'Rampur Primary Health Centre'
    }
  };

  const extensions = [];
  if (patient.riskLevel) {
    extensions.push({
      url: 'http://offlinehealth.org/fhir/StructureDefinition/risk-level',
      valueString: patient.riskLevel
    });
  }
  if (patient.category) {
    extensions.push({
      url: 'http://offlinehealth.org/fhir/StructureDefinition/care-category',
      valueString: patient.category
    });
  }
  if (extensions.length > 0) {
    resource.extension = extensions;
  }

  return resource;
}

export function vitalsToFHIRObservations(assessment, patient) {
  if (!assessment) return [];
  const observations = [];
  const fhirPatientId = `pat-${patient?.patientId || patient?.id || assessment.patientId}`;
  const effectiveDate = new Date(assessment.assessmentDate || assessment.createdAt || Date.now()).toISOString();
  const performer = [{ display: assessment.assessedBy || 'Community Health Worker (ASHA)' }];

  const commonProps = {
    status: 'final',
    category: [
      {
        coding: [
          {
            system: 'http://terminology.hl7.org/CodeSystem/observation-category',
            code: 'vital-signs',
            display: 'Vital Signs'
          }
        ]
      }
    ],
    subject: {
      reference: `Patient/${fhirPatientId}`,
      display: patient?.name || 'Patient'
    },
    effectiveDateTime: effectiveDate,
    performer: performer
  };

  // 1. Blood Pressure (Panel with Systolic & Diastolic)
  if (assessment.systolicBp && assessment.diastolicBp) {
    observations.push({
      resourceType: 'Observation',
      id: `obs-bp-${assessment.id || Date.now()}`,
      ...commonProps,
      code: {
        coding: [
          {
            system: 'http://loinc.org',
            code: '85354-9',
            display: 'Blood pressure panel with all children optional'
          }
        ],
        text: 'Blood Pressure'
      },
      component: [
        {
          code: {
            coding: [{ system: 'http://loinc.org', code: '8480-6', display: 'Systolic blood pressure' }],
            text: 'Systolic blood pressure'
          },
          valueQuantity: {
            value: Number(assessment.systolicBp),
            unit: 'mmHg',
            system: 'http://unitsofmeasure.org',
            code: 'mm[Hg]'
          }
        },
        {
          code: {
            coding: [{ system: 'http://loinc.org', code: '8462-4', display: 'Diastolic blood pressure' }],
            text: 'Diastolic blood pressure'
          },
          valueQuantity: {
            value: Number(assessment.diastolicBp),
            unit: 'mmHg',
            system: 'http://unitsofmeasure.org',
            code: 'mm[Hg]'
          }
        }
      ]
    });
  }

  // 2. Pulse
  if (assessment.pulse) {
    observations.push({
      resourceType: 'Observation',
      id: `obs-pulse-${assessment.id || Date.now()}`,
      ...commonProps,
      code: {
        coding: [{ system: 'http://loinc.org', code: '8867-4', display: 'Heart rate' }],
        text: 'Heart Rate'
      },
      valueQuantity: {
        value: Number(assessment.pulse),
        unit: 'beats/minute',
        system: 'http://unitsofmeasure.org',
        code: '/min'
      }
    });
  }

  // 3. SpO2
  if (assessment.spo2) {
    observations.push({
      resourceType: 'Observation',
      id: `obs-spo2-${assessment.id || Date.now()}`,
      ...commonProps,
      code: {
        coding: [{ system: 'http://loinc.org', code: '2708-6', display: 'Oxygen saturation in Arterial blood' }],
        text: 'Oxygen Saturation (SpO2)'
      },
      valueQuantity: {
        value: Number(assessment.spo2),
        unit: '%',
        system: 'http://unitsofmeasure.org',
        code: '%'
      }
    });
  }

  // 4. Glucose
  if (assessment.bloodGlucose) {
    observations.push({
      resourceType: 'Observation',
      id: `obs-glucose-${assessment.id || Date.now()}`,
      ...commonProps,
      category: [
        {
          coding: [{ system: 'http://terminology.hl7.org/CodeSystem/observation-category', code: 'laboratory', display: 'Laboratory' }]
        }
      ],
      code: {
        coding: [{ system: 'http://loinc.org', code: '2339-0', display: 'Glucose [Mass/volume] in Blood' }],
        text: `Blood Glucose (${assessment.glucoseContext || 'Random'})`
      },
      valueQuantity: {
        value: Number(assessment.bloodGlucose),
        unit: 'mg/dL',
        system: 'http://unitsofmeasure.org',
        code: 'mg/dL'
      }
    });
  }

  // 5. Temperature
  if (assessment.temperature) {
    observations.push({
      resourceType: 'Observation',
      id: `obs-temp-${assessment.id || Date.now()}`,
      ...commonProps,
      code: {
        coding: [{ system: 'http://loinc.org', code: '8310-5', display: 'Body temperature' }],
        text: 'Body Temperature'
      },
      valueQuantity: {
        value: Number(assessment.temperature),
        unit: '°C',
        system: 'http://unitsofmeasure.org',
        code: 'Cel'
      }
    });
  }

  // 6. Weight
  if (assessment.weight) {
    observations.push({
      resourceType: 'Observation',
      id: `obs-wt-${assessment.id || Date.now()}`,
      ...commonProps,
      code: {
        coding: [{ system: 'http://loinc.org', code: '29463-7', display: 'Body weight' }],
        text: 'Body Weight'
      },
      valueQuantity: {
        value: Number(assessment.weight),
        unit: 'kg',
        system: 'http://unitsofmeasure.org',
        code: 'kg'
      }
    });
  }

  // 7. Height
  if (assessment.height) {
    observations.push({
      resourceType: 'Observation',
      id: `obs-ht-${assessment.id || Date.now()}`,
      ...commonProps,
      code: {
        coding: [{ system: 'http://loinc.org', code: '8302-2', display: 'Body height' }],
        text: 'Body Height'
      },
      valueQuantity: {
        value: Number(assessment.height),
        unit: 'cm',
        system: 'http://unitsofmeasure.org',
        code: 'cm'
      }
    });
  }

  return observations;
}

export function encounterToFHIR(encounterData, patient) {
  const fhirPatientId = `pat-${patient?.patientId || patient?.id || encounterData.patientId}`;
  const encounterId = `enc-${encounterData.id || encounterData.assessmentId || Date.now()}`;
  const startDate = new Date(encounterData.date || encounterData.assessmentDate || encounterData.createdAt || Date.now()).toISOString();

  return {
    resourceType: 'Encounter',
    id: encounterId,
    meta: {
      profile: ['http://hl7.org/fhir/StructureDefinition/Encounter']
    },
    status: encounterData.status === 'completed' ? 'finished' : (encounterData.status || 'finished'),
    class: {
      system: 'http://terminology.hl7.org/CodeSystem/v3-ActCode',
      code: encounterData.visitType === 'Home Visit' ? 'HH' : 'AMB',
      display: encounterData.visitType === 'Home Visit' ? 'Home Health' : 'Ambulatory'
    },
    type: [
      {
        coding: [
          {
            system: 'http://snomed.info/sct',
            code: '308335008',
            display: encounterData.assessmentType || encounterData.visitType || 'Patient Encounter'
          }
        ],
        text: encounterData.assessmentType || encounterData.visitType || 'Community Health Assessment'
      }
    ],
    subject: {
      reference: `Patient/${fhirPatientId}`,
      display: patient?.name || 'Patient'
    },
    period: {
      start: startDate,
      end: startDate
    },
    serviceProvider: {
      reference: 'Organization/org-facility-001',
      display: encounterData.facilityId || 'Rampur Primary Health Centre'
    }
  };
}

export function documentToFHIRDocRef(documentData, patient) {
  const fhirPatientId = `pat-${patient?.patientId || patient?.id || documentData.patientId}`;
  const docId = `doc-${documentData.id || Date.now()}`;
  const createdDate = new Date(documentData.createdDate || documentData.createdAt || Date.now()).toISOString();

  return {
    resourceType: 'DocumentReference',
    id: docId,
    meta: {
      profile: ['http://hl7.org/fhir/StructureDefinition/DocumentReference']
    },
    status: 'current',
    docStatus: 'final',
    type: {
      coding: [
        {
          system: 'http://loinc.org',
          code: '11488-4',
          display: documentData.documentTitle || 'Consultation note'
        }
      ],
      text: documentData.documentTitle || 'Clinical Report'
    },
    category: [
      {
        coding: [
          {
            system: 'http://hl7.org/fhir/us/core/CodeSystem/us-core-documentreference-category',
            code: 'clinical-note',
            display: 'Clinical Note'
          }
        ]
      }
    ],
    subject: {
      reference: `Patient/${fhirPatientId}`,
      display: patient?.name || 'Patient'
    },
    date: createdDate,
    content: [
      {
        attachment: {
          contentType: documentData.mimeType || 'application/pdf',
          url: documentData.fileUrl || `/api/fhir/documents/${documentData.id}/download`,
          size: documentData.fileSize || 102400,
          title: documentData.documentTitle || 'Clinical Document',
          creation: createdDate
        }
      }
    ]
  };
}

export function consentToFHIR(consentData, patient) {
  const fhirPatientId = `pat-${patient?.patientId || patient?.id || consentData.patientId}`;
  const consentId = `consent-${consentData.id || Date.now()}`;
  const consentDate = new Date(consentData.consentDate || consentData.createdAt || Date.now()).toISOString();

  return {
    resourceType: 'Consent',
    id: consentId,
    meta: {
      profile: ['http://hl7.org/fhir/StructureDefinition/Consent']
    },
    status: consentData.consentStatus === 'revoked' ? 'inactive' : (consentData.consentStatus || 'active'),
    scope: {
      coding: [
        {
          system: 'http://terminology.hl7.org/CodeSystem/consentscope',
          code: 'patient-privacy',
          display: 'Privacy Consent'
        }
      ]
    },
    category: [
      {
        coding: [
          {
            system: 'http://terminology.hl7.org/CodeSystem/v3-ActCode',
            code: 'IDSCL',
            display: 'Information Disclosure'
          }
        ]
      }
    ],
    patient: {
      reference: `Patient/${fhirPatientId}`,
      display: patient?.name || 'Patient'
    },
    dateTime: consentDate,
    provision: {
      type: consentData.consentStatus === 'revoked' ? 'deny' : 'permit',
      purpose: [
        {
          system: 'http://terminology.hl7.org/CodeSystem/v3-ActReason',
          code: 'TREAT',
          display: consentData.purposeOfSharing || 'Treatment'
        }
      ]
    }
  };
}

export function generateFHIRBundle(patient, observations = [], encounters = [], documents = [], consents = [], bundleType = 'collection') {
  const patientResource = patientToFHIR(patient);
  const entries = [
    { fullUrl: `urn:uuid:${patientResource.id}`, resource: patientResource }
  ];

  observations.forEach(o => entries.push({ fullUrl: `urn:uuid:${o.id}`, resource: o }));
  encounters.forEach(e => entries.push({ fullUrl: `urn:uuid:${e.id}`, resource: e }));
  documents.forEach(d => entries.push({ fullUrl: `urn:uuid:${d.id}`, resource: d }));
  consents.forEach(c => entries.push({ fullUrl: `urn:uuid:${c.id}`, resource: c }));

  return {
    resourceType: 'Bundle',
    id: `bundle-pat-${patient.patientId || patient.id}-${Date.now()}`,
    meta: {
      lastUpdated: new Date().toISOString(),
      profile: ['http://hl7.org/fhir/StructureDefinition/Bundle']
    },
    type: bundleType,
    total: entries.length,
    timestamp: new Date().toISOString(),
    entry: entries
  };
}

export default {
  patientToFHIR,
  vitalsToFHIRObservations,
  encounterToFHIR,
  documentToFHIRDocRef,
  consentToFHIR,
  generateFHIRBundle
};
