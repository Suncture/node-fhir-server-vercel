process.env.VERCEL = process.env.VERCEL || '1';

const serverless = require('serverless-http');

let serverlessHandler;

module.exports = async (req, res) => {
  const { getBootstrapPromise } = require('../src/bootstrap');
  const { expressApp } = await getBootstrapPromise();

  if (!serverlessHandler) {
    serverlessHandler = serverless(expressApp);
  }

  return serverlessHandler(req, res);
};
