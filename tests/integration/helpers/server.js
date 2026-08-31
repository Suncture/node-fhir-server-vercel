const net = require('net');
const { MongoClient } = require('mongodb');

let httpServer;
let startedBaseUrl;

function getFreePort() {
  return new Promise((resolve, reject) => {
    const probe = net.createServer();
    probe.listen(0, '127.0.0.1', () => {
      const { port } = probe.address();
      probe.close((error) => {
        if (error) {
          reject(error);
          return;
        }
        resolve(port);
      });
    });
    probe.on('error', reject);
  });
}

async function assertMongoAvailable() {
  const host = process.env.MONGO_HOSTNAME || '127.0.0.1:27017';
  const client = new MongoClient(`mongodb://${host}`, {
    serverSelectionTimeoutMS: 3000,
  });

  try {
    await client.connect();
    await client.db('admin').command({ ping: 1 });
  } catch (error) {
    throw new Error(
      `MongoDB is not reachable at ${host}. Start it with "docker compose up -d mongo" or set FHIR_BASE_URL to an existing FHIR server.`,
      { cause: error }
    );
  } finally {
    await client.close();
  }
}

async function startTestServer() {
  if (process.env.FHIR_BASE_URL) {
    startedBaseUrl = process.env.FHIR_BASE_URL.replace(/\/$/, '');
    return startedBaseUrl;
  }

  process.env.MONGO_HOSTNAME = process.env.MONGO_HOSTNAME || '127.0.0.1:27017';
  process.env.MONGO_DB_NAME = process.env.MONGO_DB_NAME || 'suncture-r4-test';

  await assertMongoAvailable();

  const port = await getFreePort();
  process.env.SERVER_PORT = String(port);
  process.env.PORT = String(port);

  const { getBootstrapPromise } = require('../../../src/bootstrap');
  const { server } = await getBootstrapPromise();

  await new Promise((resolve, reject) => {
    server.listen(port, '127.0.0.1', (error) => {
      if (error) {
        reject(error);
        return;
      }
      resolve();
    });
  });

  httpServer = server.app;

  startedBaseUrl = `http://127.0.0.1:${port}/4_0_0`;
  return startedBaseUrl;
}

async function stopTestServer() {
  if (!httpServer) {
    return;
  }

  await new Promise((resolve, reject) => {
    httpServer.close((error) => {
      if (error) {
        reject(error);
        return;
      }
      resolve();
    });
  });

  httpServer = undefined;
}

function getStartedBaseUrl() {
  return startedBaseUrl;
}

module.exports = {
  startTestServer,
  stopTestServer,
  getStartedBaseUrl,
};
