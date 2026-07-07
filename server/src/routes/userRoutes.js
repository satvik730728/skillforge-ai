'use strict';

const { Router } = require('express');
const { requireAuth } = require('../middleware/auth');
const { upsertMe, getMe, updateMe, deleteMe } = require('../controllers/userController');

const router = Router();

router.use(requireAuth);

router.post('/', upsertMe); // create-or-update on sign-in
router.get('/me', getMe);
router.patch('/me', updateMe);
router.delete('/me', deleteMe);

module.exports = router;
