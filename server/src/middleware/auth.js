'use strict';

const path = require('path');
const admin = require('firebase-admin');
const config = require('../config');
const { unauthorized } = require('../utils/apiError');

let initialized = false;

/**
 * Resolve the Firebase Admin credentials. Supports, in priority order:
 *   1. FIREBASE_SERVICE_ACCOUNT env var
 *        - raw JSON string
 *        - path to a service-account JSON file
 *   2. GOOGLE_APPLICATION_CREDENTIALS env var
 *        - path to a service-account JSON file (Google standard)
 */
const resolveCredentials = () => {
  const raw = (config.firebaseServiceAccount || '').trim();
  if (raw) {
    if (raw.startsWith('{')) return JSON.parse(raw);
    // Treat as file path (relative paths are resolved from process.cwd())
    const resolved = path.isAbsolute(raw) ? raw : path.resolve(process.cwd(), raw);
    return require(resolved);
  }

  const adcPath = (process.env.GOOGLE_APPLICATION_CREDENTIALS || '').trim();
  if (adcPath) {
    const resolved = path.isAbsolute(adcPath)
      ? adcPath
      : path.resolve(process.cwd(), adcPath);
    return require(resolved);
  }

  return null;
};

const initFirebaseAdmin = () => {
  if (initialized) return admin;

  const credentials = resolveCredentials();
  if (!credentials) {
    // eslint-disable-next-line no-console
    console.warn(
      '[firebase] No credentials found. Set FIREBASE_SERVICE_ACCOUNT ' +
        '(JSON string or file path) or GOOGLE_APPLICATION_CREDENTIALS ' +
        '(file path). Auth middleware will reject all calls.'
    );
    initialized = true;
    return admin;
  }

  admin.initializeApp({
    credential: admin.credential.cert(credentials),
  });
  initialized = true;
  // eslint-disable-next-line no-console
  console.log('✅ Firebase Admin initialized');
  return admin;
};

// Initialize once on import. Side-effect: the server fails fast if the
// service account is malformed.
try {
  initFirebaseAdmin();
} catch (err) {
  // eslint-disable-next-line no-console
  console.error('[firebase] init failed:', err.message);
}

const extractBearer = (req) => {
  const header = req.headers.authorization || req.headers.Authorization;
  if (!header || typeof header !== 'string') return null;
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) return null;
  return token;
};

/**
 * Verifies a Firebase ID token from the `Authorization: Bearer <token>`
 * header. On success, attaches:
 *   - req.user     = { uid, email, name, picture, provider }
 *   - req.idToken  = the raw token (useful for downstream calls)
 */
const requireAuth = async (req, _res, next) => {
  try {
    if (!admin.apps.length) {
      return next(unauthorized('Auth not configured on the server.'));
    }
    const token = extractBearer(req);
    if (!token) return next(unauthorized('Missing Authorization: Bearer <token> header.'));

    const decoded = await admin.auth().verifyIdToken(token);
    req.user = {
      uid: decoded.uid,
      email: decoded.email || null,
      name: decoded.name || decoded.email?.split('@')[0] || 'Learner',
      picture: decoded.picture || null,
      provider: decoded.firebase?.sign_in_provider || 'firebase',
    };
    req.idToken = token;
    return next();
  } catch (err) {
    return next(unauthorized('Invalid or expired auth token.'));
  }
};

module.exports = { requireAuth, admin };
