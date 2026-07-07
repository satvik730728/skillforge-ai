'use strict';

const { Router } = require('express');
const { requireAuth } = require('../middleware/auth');
const { getProgress, setProgress, bumpProgress } = require('../controllers/progressController');

const router = Router();

router.use(requireAuth);

router.get('/', getProgress);
router.put('/:courseId', setProgress);
router.post('/:courseId/bump', bumpProgress);

module.exports = router;
