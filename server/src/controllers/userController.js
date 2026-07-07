'use strict';

const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const { notFound } = require('../utils/apiError');

/**
 * Create-or-update the current user. Called right after sign-in.
 * Body: { displayName?, photoURL? }
 * We intentionally trust the Firebase-verified `req.user.uid` — never the body.
 */
const upsertMe = asyncHandler(async (req, res) => {
  const { uid, email, name, picture, provider } = req.user;
  const { displayName, photoURL } = req.body || {};

  const update = {
    email: email || undefined,
    displayName: displayName || name || null,
    photoURL: photoURL || picture || null,
    provider,
  };

  const doc = await User.findByIdAndUpdate(uid, update, {
    new: true,
    upsert: true,
    setDefaultsOnInsert: true,
    runValidators: true,
  });

  res.json(doc.toJSON());
});

const getMe = asyncHandler(async (req, res) => {
  const doc = await User.findById(req.user.uid);
  if (!doc) {
    // The user has a valid Firebase token but no profile yet — return a
    // minimal one so the dashboard doesn't crash.
    return res.json({
      uid: req.user.uid,
      email: req.user.email,
      displayName: req.user.name,
      photoURL: req.user.picture,
      provider: req.user.provider,
    });
  }
  res.json(doc.toJSON());
});

const updateMe = asyncHandler(async (req, res) => {
  const { displayName, photoURL } = req.body || {};
  const update = {};
  if (typeof displayName === 'string' && displayName.trim().length) {
    update.displayName = displayName.trim();
  }
  if (typeof photoURL === 'string') update.photoURL = photoURL;

  const doc = await User.findByIdAndUpdate(req.user.uid, update, {
    new: true,
    upsert: true,
    setDefaultsOnInsert: true,
  });
  res.json(doc.toJSON());
});

const deleteMe = asyncHandler(async (req, res) => {
  const removed = await User.findByIdAndDelete(req.user.uid);
  if (!removed) throw notFound('User not found.');
  res.json({ ok: true });
});

module.exports = { upsertMe, getMe, updateMe, deleteMe };
