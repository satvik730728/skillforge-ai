'use strict';

const Chat = require('../models/Chat');
const asyncHandler = require('../utils/asyncHandler');
const { notFound } = require('../utils/apiError');
const { newId } = require('../utils/ids');

/**
 * GET /api/chats
 * Lists the current user's chats, newest first. Capped at 50 to mirror
 * the original Firestore query (no client-side slicing needed).
 */
const listChats = asyncHandler(async (req, res) => {
  const chats = await Chat.find({ uid: req.user.uid })
    .sort({ updatedAt: -1 })
    .limit(50)
    .lean();
  res.json(
    chats.map((c) => ({
      ...c,
      updatedAt: c.updatedAt ? new Date(c.updatedAt).getTime() : Date.now(),
      createdAt: c.createdAt ? new Date(c.createdAt).getTime() : Date.now(),
    }))
  );
});

/**
 * POST /api/chats
 * Body: { id?, title, subject, messages }
 * Upserts by id (creating one if missing). Used by the AI Tutor "Save" button.
 */
const saveChat = asyncHandler(async (req, res) => {
  const { id, title = 'Untitled', subject = '', messages = [] } = req.body || {};
  const docId = (id && String(id).trim()) || newId();

  const doc = await Chat.findOneAndUpdate(
    { id: docId, uid: req.user.uid },
    {
      $set: {
        uid: req.user.uid,
        title,
        subject,
        messages,
        updatedAt: new Date(),
      },
      $setOnInsert: { id: docId, createdAt: new Date() },
    },
    { new: true, upsert: true, setDefaultsOnInsert: true, runValidators: true }
  );

  const json = doc.toJSON();
  res.status(201).json(json);
});

/**
 * DELETE /api/chats/:id
 */
const deleteChat = asyncHandler(async (req, res) => {
  const result = await Chat.findOneAndDelete({ id: req.params.id, uid: req.user.uid });
  if (!result) throw notFound('Chat not found.');
  res.json({ ok: true });
});

module.exports = { listChats, saveChat, deleteChat };
