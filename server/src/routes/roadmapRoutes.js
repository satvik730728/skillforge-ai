'use strict';

const { Router } = require('express');
const { requireAuth } = require('../middleware/auth');
const { listRoadmaps, saveRoadmap, deleteRoadmap } = require('../controllers/roadmapController');

const router = Router();

router.use(requireAuth);

router.get('/', listRoadmaps);
router.post('/', saveRoadmap);
router.delete('/:id', deleteRoadmap);

module.exports = router;
