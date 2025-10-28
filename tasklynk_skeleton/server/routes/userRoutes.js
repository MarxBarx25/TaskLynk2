const express = require('express');
const router = express.Router();
const userCtrl = require('../controllers/userController');
const auth = require('../middleware/authMiddleware');

router.get('/me', auth, userCtrl.me);
router.get('/pending', auth, userCtrl.pendingApprovals);
router.post('/approve/:id', auth, userCtrl.approveUser);
router.post('/remove/:id', auth, userCtrl.removeUser);

module.exports = router;
