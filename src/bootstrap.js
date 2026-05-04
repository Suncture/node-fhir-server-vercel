const express = require('express');
const FHIRServer = require('@bluehalo/node-fhir-server-core');
const asyncHandler = require('./lib/async-handler');
const { connect: mongoClient } = require('./lib/mongo');
const globals = require('./globals');
const { fhirServerConfig, mongoConfig } = require('./config');
const { CLIENT, CLIENT_DB } = require('./constants');

function vercelPathFix(req, _res, next) {
  const orig =
    req.headers['x-vercel-original-path'] ||
    req.headers['x-forwarded-path'] ||
    req.headers['x-invoke-path'];
  if (orig) {
    const queryIndex = req.url.indexOf('?');
    const query = queryIndex >= 0 ? req.url.slice(queryIndex) : '';
    const pathOnly = orig.split('?')[0];
    req.url = pathOnly + query;
  }
  return next();
}

async function bootstrap() {
  const [mongoErr, client] = await asyncHandler(
    mongoClient(mongoConfig.connection, mongoConfig.options)
  );

  if (mongoErr) {
    throw mongoErr;
  }

  globals.set(CLIENT, client);
  globals.set(CLIENT_DB, client.db(mongoConfig.db_name));

  let server;
  if (process.env.VERCEL) {
    const baseApp = express();
    baseApp.use(vercelPathFix);
    server = FHIRServer.initialize(fhirServerConfig, baseApp);
  } else {
    server = FHIRServer.initialize(fhirServerConfig);
  }

  return { server, expressApp: server.app };
}

function getBootstrapPromise() {
  if (!global.__fhirBootstrapPromise) {
    global.__fhirBootstrapPromise = bootstrap();
  }
  return global.__fhirBootstrapPromise;
}

module.exports = {
  bootstrap,
  getBootstrapPromise,
};
