'use strict';

const crypto = require('crypto');

/**
 * 12-char url-safe id, e.g. "k3j2l0a1pq9x". Good enough for non-sensitive
 * client-generated keys (chats, roadmaps, quiz results, notes, resumes).
 */
const newId = () => crypto.randomBytes(8).toString('base64url');

module.exports = { newId };
