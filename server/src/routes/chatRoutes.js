'use strict';

const { Router } = require('express');
const { requireAuth } = require('../middleware/auth');
const { listChats, saveChat, deleteChat } = require('../controllers/chatController');

const router = Router();

router.use(requireAuth);

router.get('/', listChats);
router.post('/', saveChat);
router.delete('/:id', deleteChat);

module.exports = router;
