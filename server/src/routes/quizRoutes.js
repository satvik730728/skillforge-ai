'use strict';

const { Router } = require('express');
const { requireAuth } = require('../middleware/auth');
const { listQuizResults, saveQuizResult, deleteQuizResult } = require('../controllers/quizController');

const router = Router();

router.use(requireAuth);

router.get('/', listQuizResults);
router.post('/', saveQuizResult);
router.delete('/:id', deleteQuizResult);

module.exports = router;
