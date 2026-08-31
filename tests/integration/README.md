# Integration tests

Patient-scenario tests use [fhir-kit-client](https://vermonster.github.io/fhir-kit-client/) against a running FHIR R4 server.

## Run locally

Start MongoDB, then run the suite:

```bash
docker compose up -d mongo
MONGO_HOSTNAME=127.0.0.1:27017 yarn test:integration
```

Or point at an existing server (for example the dockerized FHIR app from CI):

```bash
FHIR_BASE_URL=http://127.0.0.1:3000/4_0_0 yarn test:integration
```

## Scenario covered

The test simulates an Evercare outpatient AI Doctors intake:

1. Verify Patient capabilities
2. Register patient (MRN, demographics, Lekki address)
3. Read and search the patient
4. Record a penicillin allergy
5. Update contact details
6. Patch active status
7. Delete the patient record
