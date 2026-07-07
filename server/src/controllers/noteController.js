'use strict';

const Note = require('../models/Note');
const asyncHandler = require('../utils/asyncHandler');
const { notFound } = require('../utils/apiError');
const { newId } = require('../utils/ids');

const listNotes = asyncHandler(async (req, res) => {
  const notes = await Note.find({ uid: req.user.uid })
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();
  res.json(
    notes.map((n) => ({
      ...n,
      createdAt: n.createdAt ? new Date(n.createdAt).getTime() : Date.now(),
    }))
  );
});

const saveNote = asyncHandler(async (req, res) => {
  const {
    id,
    title = 'Untitled notes',
    notes = '',
    summary = '',
    keyPoints = [],
    revisionNotes = [],
  } = req.body || {};

  const docId = (id && String(id).trim()) || newId();
  const doc = await Note.findOneAndUpdate(
    { id: docId, uid: req.user.uid },
    {
      $set: {
        uid: req.user.uid,
        title,
        notes,
        summary,
        keyPoints,
        revisionNotes,
      },
      $setOnInsert: { id: docId, createdAt: new Date() },
    },
    { new: true, upsert: true, setDefaultsOnInsert: true, runValidators: true }
  );
  res.status(201).json(doc.toJSON());
});

const deleteNote = asyncHandler(async (req, res) => {
  const removed = await Note.findOneAndDelete({ id: req.params.id, uid: req.user.uid });
  if (!removed) throw notFound('Note not found.');
  res.json({ ok: true });
});

module.exports = { listNotes, saveNote, deleteNote };
