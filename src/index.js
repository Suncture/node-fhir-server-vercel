const logger = require('@bluehalo/node-fhir-server-core').loggers.get();

const { fhirServerConfig, mongoConfig } = require('./config');
const { getBootstrapPromise } = require('./bootstrap');

let main = async function () {
  try {
    const { server } = await getBootstrapPromise();
    server.listen(fhirServerConfig.server.port, () => logger.verbose('Server is up and running!'));
  } catch (mongoErr) {
    console.error(mongoErr.message);
    console.error(mongoConfig.connection);
    process.exit(1);
  }
};

main();
