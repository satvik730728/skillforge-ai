'use strict';

require('dotenv').config();

const required = (name) => {
  const v = process.env[name];
  if (!v) throw new Error(`Missing required env var: ${name}`);
  return v;
};

const optional = (name, fallback) => {
  const v = process.env[name];
  return v && v.length ? v : fallback;
};

const config = Object.freeze({
  port: Number(optional('PORT', 5000)),
  nodeEnv: optional('NODE_ENV', 'development'),
  mongoUri: required('MONGO_URI'),
  clientOrigins: optional('CLIENT_ORIGIN', 'http://localhost:5173')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  firebaseServiceAccount: optional('FIREBASE_SERVICE_ACCOUNT', null),
  isProd: optional('NODE_ENV', 'development') === 'production',
});

module.exports = config;
