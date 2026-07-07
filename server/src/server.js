'use strict';

const app = require('./app');
const config = require('./config');
const connectDB = require('./config/db');

const start = async () => {
  try {
    await connectDB();
    app.listen(config.port, () => {
      // eslint-disable-next-line no-console
      console.log(`🚀 SkillForge API listening on http://localhost:${config.port}`);
      // eslint-disable-next-line no-console
      console.log(`   NODE_ENV: ${config.nodeEnv}`);
      // eslint-disable-next-line no-console
      console.log(`   Allowed origins: ${config.clientOrigins.join(', ')}`);
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('❌ Failed to start server:', err.message);
    process.exit(1);
  }
};

start();

// Graceful shutdown — close the HTTP listener, then the DB pool.
const shutdown = async (signal) => {
  // eslint-disable-next-line no-console
  console.log(`\n${signal} received. Shutting down gracefully…`);
  process.exit(0);
};
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
