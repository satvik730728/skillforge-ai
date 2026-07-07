'use strict';

const mongoose = require('mongoose');
const config = require('./index');

let connecting = null;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  if (connecting) return connecting;

  mongoose.set('strictQuery', true);

  // Prefer public resolvers when MONGO_URI is an SRV URI. Some local
  // network DNS servers (and Node's default c-ares path on Windows) fail
  // SRV lookups with ECONNREFUSED even though `nslookup` works. Falling
  // back to Google / Cloudflare resolvers is harmless because the SRV
  // records for *.mongodb.net are public, and it unblocks connection.
  if (config.mongoUri.startsWith('mongodb+srv://')) {
    const dns = require('dns');
    try {
      dns.setServers(['8.8.8.8', '1.1.1.1', '8.8.4.4']);
      // eslint-disable-next-line no-console
      console.log('🔧 DNS resolvers set to: 8.8.8.8, 1.1.1.1, 8.8.4.4 (SRV-friendly)');
    } catch (e) {
      // eslint-disable-next-line no-console
      console.warn('⚠️  Could not override DNS resolvers:', e.message);
    }
  }

  connecting = mongoose
    .connect(config.mongoUri, {
      serverSelectionTimeoutMS: 10000,
      maxPoolSize: 20,
    })
    .then((conn) => {
      // eslint-disable-next-line no-console
      console.log(`✅ MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
      return conn;
    })
    .catch((err) => {
      connecting = null;
      // eslint-disable-next-line no-console
      console.error('❌ MongoDB connection error:', err.message);
      throw err;
    });

  return connecting;
};

module.exports = connectDB;
