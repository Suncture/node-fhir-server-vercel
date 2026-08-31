const { startTestServer, stopTestServer } = require('./helpers/server');
const {
  createFhirClient,
  loadFhirKitClient,
  isPatient,
  isAllergyIntolerance,
  getBundleEntries,
} = require('./helpers/fhir-client');
const {
  buildRunKey,
  buildEvercarePatient,
  buildPenicillinAllergy,
} = require('./fixtures/patient-scenario');

describe('Patient scenario (fhir-kit-client integration)', () => {
  let client;
  let CapabilityTool;
  let baseUrl;
  let runKey;
  let patientId;
  let allergyId;
  let mrn;

  beforeAll(async () => {
    baseUrl = await startTestServer();
    client = await createFhirClient(baseUrl);
    ({ CapabilityTool } = await loadFhirKitClient());

    runKey = buildRunKey();
    patientId = `integration-patient-${runKey}`;
    allergyId = `integration-allergy-${runKey}`;
    mrn = `EVR-${runKey}`;
  });

  afterAll(async () => {
    await stopTestServer();
  });

  it('advertises Patient interactions in the capability statement', async () => {
    const capabilityStatement = await client.capabilityStatement();
    const capabilityTool = new CapabilityTool(capabilityStatement);

    expect(capabilityTool.resourceCan('Patient', 'read')).toBe(true);
    expect(capabilityTool.resourceCan('Patient', 'create')).toBe(true);
    expect(capabilityTool.resourceCan('Patient', 'update')).toBe(true);
    expect(capabilityTool.resourceCan('Patient', 'search-type')).toBe(true);
  });

  it('registers an Evercare outpatient for AI Doctors follow-up', async () => {
    const patient = buildEvercarePatient({ id: patientId, mrn, runKey });

    const created = await client.update({
      resourceType: 'Patient',
      id: patientId,
      body: patient,
    });

    expect(isPatient(created)).toBe(true);
    expect(created.id).toBe(patientId);
    expect(created.name?.[0]?.family).toBe('Okonkwo');
    expect(created.identifier?.[0]?.value).toBe(mrn);
    expect(created.address?.[0]?.city).toBe('Lekki');
  });

  it('retrieves the patient record by id after registration', async () => {
    const patient = await client.read({ resourceType: 'Patient', id: patientId });

    expect(isPatient(patient)).toBe(true);
    expect(patient.id).toBe(patientId);
    expect(patient.active).toBe(true);
    expect(patient.telecom?.some((contact) => contact.system === 'email')).toBe(true);
  });

  it('finds the patient when searching by family name', async () => {
    const bundle = await client.search({
      resourceType: 'Patient',
      searchParams: { family: 'Okonkwo', _count: '20' },
    });

    const patients = getBundleEntries(bundle).filter(isPatient);
    const matchedPatient = patients.find((entry) => entry.id === patientId);

    expect(matchedPatient).toBeDefined();
    expect(matchedPatient?.name?.[0]?.given).toContain('Adaeze');
  });

  it('records a confirmed medication allergy during clinical intake', async () => {
    const allergy = buildPenicillinAllergy({ id: allergyId, patientId });

    const created = await client.update({
      resourceType: 'AllergyIntolerance',
      id: allergyId,
      body: allergy,
    });

    expect(isAllergyIntolerance(created)).toBe(true);
    expect(created.patient?.reference).toBe(`Patient/${patientId}`);
    expect(created.criticality).toBe('high');
  });

  it('returns the allergy when read back for pre-consultation safety checks', async () => {
    const allergy = await client.read({
      resourceType: 'AllergyIntolerance',
      id: allergyId,
    });

    expect(isAllergyIntolerance(allergy)).toBe(true);
    expect(allergy.code?.text).toBe('Penicillin');
    expect(allergy.patient?.reference).toBe(`Patient/${patientId}`);
  });

  it('updates patient contact details after intake completes', async () => {
    const existing = await client.read({ resourceType: 'Patient', id: patientId });
    const updatedEmail = `adaeze.updated.${runKey}@example.com`;

    const updatedPatient = {
      ...existing,
      telecom: [
        ...(existing.telecom ?? []).filter((contact) => contact.system !== 'email'),
        {
          system: 'email',
          value: updatedEmail,
          use: 'home',
        },
      ],
    };

    const saved = await client.update({
      resourceType: 'Patient',
      id: patientId,
      body: updatedPatient,
    });

    expect(saved.telecom?.some((contact) => contact.value === updatedEmail)).toBe(true);
  });

  it('patches patient active status using JSON Patch', async () => {
    await client.patch({
      resourceType: 'Patient',
      id: patientId,
      jsonPatch: [{ op: 'replace', path: '/active', value: false }],
    });

    const patient = await client.read({ resourceType: 'Patient', id: patientId });
    expect(patient.active).toBe(false);
  });

  it('removes the patient record after the scenario completes', async () => {
    await client.delete({ resourceType: 'Patient', id: patientId });

    await expect(client.read({ resourceType: 'Patient', id: patientId })).rejects.toThrow();
  });
});
