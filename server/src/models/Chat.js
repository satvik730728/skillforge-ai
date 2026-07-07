'use strict';

const mongoose = require('mongoose');

/**
 * Saved chat thread. Owner-scoped via `uid`. The `id` is the original
 * Firestore doc id, preserved so the frontend doesn't need to change
 * how it identifies chats.
 */
const messageSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ['user', 'assistant', 'system'], required: true },
    content: { type: String, required: true },
  },
  { _id: false }
);

const chatSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    uid: { type: String, required: true, index: true },
    title: { type: String, default: 'Untitled' },
    subject: { type: String, default: '' },
    messages: { type: [messageSchema], default: [] },
    updatedAt: { type: Date, default: Date.now },
  },
  { timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' }, versionKey: false }
);

chatSchema.index({ uid: 1, updatedAt: -1 });

chatSchema.set('toJSON', {
  transform: (_doc, ret) => {
    // Match Firestore shape: emit numeric timestamps the frontend can format.
    ret.updatedAt = ret.updatedAt instanceof Date ? ret.updatedAt.getTime() : ret.updatedAt;
    ret.createdAt = ret.createdAt instanceof Date ? ret.createdAt.getTime() : ret.createdAt;
    return ret;
  },
});

module.exports = mongoose.model('Chat', chatSchema);
