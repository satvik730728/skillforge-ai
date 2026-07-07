'use strict';

const mongoose = require('mongoose');

/**
 * A notes summarizer run. We keep the raw input, the AI summary,
 * key points, and revision notes — so the user can revisit past
 * summaries from the dashboard.
 */
const noteSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    uid: { type: String, required: true, index: true },
    title: { type: String, default: 'Untitled notes' },
    notes: { type: String, default: '' },
    summary: { type: String, default: '' },
    keyPoints: { type: [String], default: [] },
    revisionNotes: { type: [String], default: [] },
    createdAt: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

noteSchema.index({ uid: 1, createdAt: -1 });

noteSchema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.createdAt = ret.createdAt instanceof Date ? ret.createdAt.getTime() : ret.createdAt;
    return ret;
  },
});

module.exports = mongoose.model('Note', noteSchema);
