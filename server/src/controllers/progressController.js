'use strict';

const CourseProgress = require('../models/CourseProgress');
const asyncHandler = require('../utils/asyncHandler');
const { notFound } = require('../utils/apiError');

/**
 * Returns the user's progress as a flat { courseId: value } map, matching
 * the original Firestore "progress" subcollection shape.
 */
const getProgress = asyncHandler(async (req, res) => {
  const rows = await CourseProgress.find({ uid: req.user.uid }).lean();
  const out = {};
  rows.forEach((r) => {
    out[r.courseId] = r.value;
  });
  res.json(out);
});

/**
 * Set one course's progress. Body: { value: number (0-100) }.
 */
const setProgress = asyncHandler(async (req, res) => {
  const { courseId } = req.params;
  const { value } = req.body || {};
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0 || n > 100) {
    return res.status(400).json({ error: 'value must be a number between 0 and 100.' });
  }

  const doc = await CourseProgress.findOneAndUpdate(
    { uid: req.user.uid, courseId },
    { $set: { value: n, updatedAt: new Date() } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
  res.json({ courseId: doc.courseId, value: doc.value });
});

/**
 * Optional helper used by the dashboard's "+10%" button: bump by 10.
 */
const bumpProgress = asyncHandler(async (req, res) => {
  const { courseId } = req.params;
  const doc = await CourseProgress.findOneAndUpdate(
    { uid: req.user.uid, courseId },
    [
      {
        $set: {
          value: { $min: [100, { $add: [{ $ifNull: ['$value', 0] }, 10] }] },
          updatedAt: new Date(),
        },
      },
    ],
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
  res.json({ courseId: doc.courseId, value: doc.value });
});

module.exports = { getProgress, setProgress, bumpProgress };
