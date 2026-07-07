'use strict';

const Roadmap = require('../models/Roadmap');
const asyncHandler = require('../utils/asyncHandler');
const { conflict, notFound } = require('../utils/apiError');
const { newId } = require('../utils/ids');

const listRoadmaps = asyncHandler(async (req, res) => {
  const roadmaps = await Roadmap.find({ uid: req.user.uid })
    .sort({ createdAt: -1 })
    .lean();
  res.json(
    roadmaps.map((r) => ({
      ...r,
      createdAt: r.createdAt ? new Date(r.createdAt).getTime() : Date.now(),
    }))
  );
});

/**
 * Save a roadmap. We use the (uid, from, to, weeks) unique index to atomically
 * detect duplicates — no separate "find then insert" race.
 */
const saveRoadmap = asyncHandler(async (req, res) => {
  const { id, from, to, weeks, content = '' } = req.body || {};
  if (!from || !to || typeof weeks !== 'number') {
    return res.status(400).json({ error: 'from, to, and weeks (number) are required.' });
  }

  const docId = (id && String(id).trim()) || newId();

  // Check for an existing duplicate so the frontend can show the right
  // toast — the unique index also prevents it, but the response shape
  // is friendlier when we return a structured result.
  const existing = await Roadmap.findOne({
    uid: req.user.uid,
    from,
    to,
    weeks,
  });
  if (existing) {
    return res.status(409).json({
      status: 'duplicate',
      id: existing.id,
      roadmap: existing.toJSON(),
    });
  }

  try {
    const doc = await Roadmap.create({
      id: docId,
      uid: req.user.uid,
      from,
      to,
      weeks,
      content,
    });
    return res.status(201).json({ status: 'saved', id: doc.id, roadmap: doc.toJSON() });
  } catch (err) {
    if (err.code === 11000) {
      // Lost a race — return the existing doc.
      const dup = await Roadmap.findOne({ uid: req.user.uid, from, to, weeks });
      return res.status(409).json({
        status: 'duplicate',
        id: dup.id,
        roadmap: dup.toJSON(),
      });
    }
    throw err;
  }
});

const deleteRoadmap = asyncHandler(async (req, res) => {
  const removed = await Roadmap.findOneAndDelete({ id: req.params.id, uid: req.user.uid });
  if (!removed) throw notFound('Roadmap not found.');
  res.json({ ok: true });
});

module.exports = { listRoadmaps, saveRoadmap, deleteRoadmap };
