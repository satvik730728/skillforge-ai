'use strict';

const { Router } = require('express');
const { requireAuth } = require('../middleware/auth');
const { listResumes, saveResume, deleteResume } = require('../controllers/resumeController');

const router = Router();

router.use(requireAuth);

router.get('/', listResumes);
router.post('/', saveResume);
router.delete('/:id', deleteResume);

module.exports = router;
