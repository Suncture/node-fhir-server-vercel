# Vercel (serverless)

> **Deprecated for production.** This fhir-server Vercel wiring is reference only. Production FHIR R4 deploys via [`suncture-web/src/app/api/r4/[[...path]]/route.ts`](../../suncture-web/src/app/api/r4/[[...path]]/route.ts). See [`suncture-web/docs/FHIR_R4_MIGRATION.md`](../../suncture-web/docs/FHIR_R4_MIGRATION.md).

**suncture-fhir** can run on Vercel using [`api/index.js`](../api/index.js) and [`serverless-http`](https://github.com/dougmoscrop/serverless-http). FHIR routes stay at the site root (for example `/4_0_0/metadata`) via [`vercel.json`](../vercel.json) rewrites to `/api`.

A minimal [`public/`](../public/) directory exists so Vercel’s default expectation for a static output folder after build is satisfied (API-only projects otherwise hit “No Output Directory named public”).

## Environment variables

Use the same variables as local development ([`env.json`](../env.json) when using the `var` loader): Mongo connection, port/logging/auth URLs as defined in [`src/config.js`](../src/config.js). In production, set secrets in the Vercel project settings. For MongoDB Atlas, you may need a full `mongodb+srv://` URI; adjust `mongoConfig.connection` if it still assumes `mongodb://${MONGO_HOSTNAME}` only.

## Local parity

Install the [Vercel CLI](https://vercel.com/docs/cli) and run:

```shell
vercel dev
```

Confirm metadata (example): `GET /4_0_0/metadata`. If routes 404 or mismatch, inspect incoming headers on Vercel and update path normalization in [`src/bootstrap.js`](../src/bootstrap.js) (`vercelPathFix`).

## Notes

- Deploy installs dependencies with `yarn install` and runs `yarn build` (syntax checks on entrypoints); optional stricter check: `yarn build:lint`.
- [`maxDuration`](../vercel.json) is set to 60 seconds for `api/index.js`; tune for your plan tier and large FHIR Bundles.
- Deploying (`vercel deploy`) is optional and not required for local development.
