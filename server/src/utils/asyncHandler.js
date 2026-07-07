'use strict';

/**
 * Wraps an async Express handler so any thrown / rejected error lands in
 * the central error middleware with the right signature.
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
