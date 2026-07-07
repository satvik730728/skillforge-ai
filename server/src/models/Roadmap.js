'use strict';

const mongoose = require('mongoose');

/**
 * Saved learning roadmap. The (uid, from, to, weeks) tuple is unique so
 * the save flow can detect duplicates atomically.
 */
const roadmapSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    uid: { type: String, required: true, index: true },
    from: { type: String, required: true },
    to: { type: String, required: true },
    weeks: { type: Number, required: true },
    content: { type: String, default: '' },
    createdAt: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

roadmapSchema.index({ uid: 1, from: 1, to: 1, weeks: 1 }, { unique: true });
roadmapSchema.index({ uid: 1, createdAt: -1 });

roadmapSchema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.createdAt = ret.createdAt instanceof Date ? ret.createdAt.getTime() : ret.createdAt;
    return ret;
  },
});

module.exports = mongoose.model('Roadmap', roadmapSchema);
