'use strict';

const { Router } = require('express');
const { requireAuth } = require('../middleware/auth');
const { listNotes, saveNote, deleteNote } = require('../controllers/noteController');

const router = Router();

router.use(requireAuth);

router.get('/', listNotes);
router.post('/', saveNote);
router.delete('/:id', deleteNote);

module.exports = router;
