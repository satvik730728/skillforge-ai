'use strict';

const ResumeHistory = require('../models/ResumeHistory');
const asyncHandler = require('../utils/asyncHandler');
const { notFound } = require('../utils/apiError');
const { newId } = require('../utils/ids');

const listResumes = asyncHandler(async (req, res) => {
  const docs = await ResumeHistory.find({ uid: req.user.uid })
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();
  res.json(
    docs.map((d) => ({
      ...d,
      createdAt: d.createdAt ? new Date(d.createdAt).getTime() : Date.now(),
    }))
  );
});

const saveResume = asyncHandler(async (req, res) => {
  const { id, title = 'My Resume', formData = {}, resume = {} } = req.body || {};
  const docId = (id && String(id).trim()) || newId();
  const doc = await ResumeHistory.findOneAndUpdate(
    { id: docId, uid: req.user.uid },
    {
      $set: {
        uid: req.user.uid,
        title,
        formData,
        resume,
      },
      $setOnInsert: { id: docId, createdAt: new Date() },
    },
    { new: true, upsert: true, setDefaultsOnInsert: true, runValidators: true }
  );
  res.status(201).json(doc.toJSON());
});

const deleteResume = asyncHandler(async (req, res) => {
  const removed = await ResumeHistory.findOneAndDelete({ id: req.params.id, uid: req.user.uid });
  if (!removed) throw notFound('Resume not found.');
  res.json({ ok: true });
});

module.exports = { listResumes, saveResume, deleteResume };
