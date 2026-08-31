let ClientConstructor;
let CapabilityToolConstructor;

async function loadFhirKitClient() {
  if (!ClientConstructor) {
    const module = await import('fhir-kit-client');
    ClientConstructor = module.Client;
    CapabilityToolConstructor = module.CapabilityTool;
  }

  return {
    Client: ClientConstructor,
    CapabilityTool: CapabilityToolConstructor,
  };
}

async function createFhirClient(baseUrl) {
  const { Client } = await loadFhirKitClient();
  return new Client({ baseUrl });
}

function isPatient(resource) {
  return resource !== null && resource !== undefined && resource.resourceType === 'Patient';
}

function isBundle(resource) {
  return resource !== null && resource !== undefined && resource.resourceType === 'Bundle';
}

function isAllergyIntolerance(resource) {
  return (
    resource !== null &&
    resource !== undefined &&
    resource.resourceType === 'AllergyIntolerance'
  );
}

function getBundleEntries(bundle) {
  if (Array.isArray(bundle)) {
    return bundle;
  }

  if (!isBundle(bundle)) {
    return [];
  }

  return (bundle.entry ?? [])
    .map((entry) => entry.resource)
    .filter((resource) => resource !== null && resource !== undefined);
}

module.exports = {
  createFhirClient,
  loadFhirKitClient,
  isPatient,
  isBundle,
  isAllergyIntolerance,
  getBundleEntries,
};
