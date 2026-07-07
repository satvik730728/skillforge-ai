'use strict';

const mongoose = require('mongoose');

/**
 * One document per (uid, courseId). Acts as a "course progress" entry
 * so the dashboard can show +10% on the courses a user has touched.
 */
const courseProgressSchema = new mongoose.Schema(
  {
    uid: { type: String, required: true, index: true },
    courseId: { type: String, required: true },
    value: { type: Number, default: 0, min: 0, max: 100 },
    updatedAt: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

courseProgressSchema.index({ uid: 1, courseId: 1 }, { unique: true });

module.exports = mongoose.model('CourseProgress', courseProgressSchema);
