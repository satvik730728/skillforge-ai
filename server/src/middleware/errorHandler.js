'use strict';

const { ApiError } = require('../utils/apiError');

/**
 * Centralized error handler. Always responds with JSON.
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, _req, res, _next) => {
  // Mongoose CastError (bad ObjectId / number coercion)
  if (err.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid identifier', details: err.message });
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    return res.status(409).json({ error: 'Duplicate entry', details: err.keyValue });
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    return res.status(400).json({ error: err.message, details: err.errors });
  }

  if (err instanceof ApiError) {
    return res.status(err.status).json({ error: err.message, details: err.details });
  }

  // eslint-disable-next-line no-console
  console.error('[unhandled error]', err);
  return res.status(500).json({ error: 'Internal server error' });
};

module.exports = errorHandler;
