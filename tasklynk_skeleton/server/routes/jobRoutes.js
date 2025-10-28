const express = require('express');
const router = express.Router();
const jobController = require('../controllers/jobController');
const auth = require('../middleware/authMiddleware');

router.get('/', jobController.list);
router.get('/:id', jobController.getOne);
router.post('/', auth, jobController.create);
router.post('/:id/bids', auth, jobController.placeBid);
router.post('/:id/assign', auth, jobController.assign);

module.exports = router;
