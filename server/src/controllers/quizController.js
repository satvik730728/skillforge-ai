'use strict';

const QuizResult = require('../models/QuizResult');
const asyncHandler = require('../utils/asyncHandler');
const { notFound } = require('../utils/apiError');
const { newId } = require('../utils/ids');

const listQuizResults = asyncHandler(async (req, res) => {
  const results = await QuizResult.find({ uid: req.user.uid })
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();
  res.json(
    results.map((q) => ({
      ...q,
      createdAt: q.createdAt ? new Date(q.createdAt).getTime() : Date.now(),
    }))
  );
});

const saveQuizResult = asyncHandler(async (req, res) => {
  const { id, topic, level = 'Intermediate', count, score, total } = req.body || {};
  if (!topic || typeof count !== 'number' || typeof score !== 'number' || typeof total !== 'number') {
    return res
      .status(400)
      .json({ error: 'topic, count, score, and total (all numbers except topic) are required.' });
  }

  const docId = (id && String(id).trim()) || newId();
  const doc = await QuizResult.create({
    id: docId,
    uid: req.user.uid,
    topic,
    level,
    count,
    score,
    total,
  });
  res.status(201).json(doc.toJSON());
});

const deleteQuizResult = asyncHandler(async (req, res) => {
  const removed = await QuizResult.findOneAndDelete({ id: req.params.id, uid: req.user.uid });
  if (!removed) throw notFound('Quiz result not found.');
  res.json({ ok: true });
});

module.exports = { listQuizResults, saveQuizResult, deleteQuizResult };
