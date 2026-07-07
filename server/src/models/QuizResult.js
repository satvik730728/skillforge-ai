'use strict';

const mongoose = require('mongoose');

/**
 * One row per completed quiz attempt. Kept small (no question payloads —
 * those would bloat the dashboard for little value).
 */
const quizResultSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    uid: { type: String, required: true, index: true },
    topic: { type: String, required: true },
    level: { type: String, default: 'Intermediate' },
    count: { type: Number, required: true },
    score: { type: Number, required: true },
    total: { type: Number, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

quizResultSchema.index({ uid: 1, createdAt: -1 });

quizResultSchema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.createdAt = ret.createdAt instanceof Date ? ret.createdAt.getTime() : ret.createdAt;
    return ret;
  },
});

module.exports = mongoose.model('QuizResult', quizResultSchema);
