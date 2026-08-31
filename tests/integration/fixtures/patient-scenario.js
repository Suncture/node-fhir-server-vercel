const FHIR_VERSION = '4_0_0';

function buildRunKey() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function buildEvercarePatient({ id, mrn, runKey }) {
  return {
    resourceType: 'Patient',
    id,
    identifier: [
      {
        use: 'official',
        type: {
          coding: [
            {
              system: 'http://terminology.hl7.org/CodeSystem/v2-0203',
              code: 'MR',
            },
          ],
        },
        system: 'https://evercare.ng/fhir/mrn',
        value: mrn,
      },
    ],
    active: true,
    name: [
      {
        use: 'official',
        family: 'Okonkwo',
        given: ['Adaeze'],
      },
    ],
    telecom: [
      {
        system: 'phone',
        value: '+2348012345678',
        use: 'mobile',
      },
      {
        system: 'email',
        value: `adaeze.okonkwo.${runKey}@example.com`,
      },
    ],
    gender: 'female',
    birthDate: '1988-03-15',
    address: [
      {
        use: 'home',
        line: ['12 Admiralty Way'],
        city: 'Lekki',
        state: 'Lagos',
        postalCode: '101245',
        country: 'NG',
      },
    ],
    managingOrganization: {
      reference: 'Organization/evercare-lekki',
    },
  };
}

function buildPenicillinAllergy({ id, patientId }) {
  return {
    resourceType: 'AllergyIntolerance',
    id,
    clinicalStatus: {
      coding: [
        {
          system: 'http://terminology.hl7.org/CodeSystem/allergyintolerance-clinical',
          code: 'active',
          display: 'Active',
        },
      ],
    },
    verificationStatus: {
      coding: [
        {
          system: 'http://terminology.hl7.org/CodeSystem/allergyintolerance-verification',
          code: 'confirmed',
          display: 'Confirmed',
        },
      ],
    },
    type: 'allergy',
    category: ['medication'],
    criticality: 'high',
    code: {
      coding: [
        {
          system: 'http://snomed.info/sct',
          code: '91936007',
          display: 'Allergy to penicillin',
        },
      ],
      text: 'Penicillin',
    },
    patient: {
      reference: `Patient/${patientId}`,
    },
  };
}

module.exports = {
  FHIR_VERSION,
  buildRunKey,
  buildEvercarePatient,
  buildPenicillinAllergy,
};
