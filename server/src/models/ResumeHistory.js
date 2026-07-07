'use strict';

const mongoose = require('mongoose');

/**
 * A resume the user generated. Stores the raw form data and the
 * AI-built structured resume. Lets them re-download the same PDF.
 */
const resumeHistorySchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    uid: { type: String, required: true, index: true },
    title: { type: String, default: 'My Resume' },
    formData: { type: Object, default: {} },
    resume: { type: Object, default: {} },
    createdAt: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

resumeHistorySchema.index({ uid: 1, createdAt: -1 });

resumeHistorySchema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.createdAt = ret.createdAt instanceof Date ? ret.createdAt.getTime() : ret.createdAt;
    return ret;
  },
});

module.exports = mongoose.model('ResumeHistory', resumeHistorySchema);
