import express from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import { createBid, updateBidStatus, listMyBids } from '../controllers/bidController.js';

const router = express.Router();

router.post('/', requireAuth, createBid);
router.put('/:id/status', requireAuth, updateBidStatus);
router.get('/me', requireAuth, listMyBids);

export default router;


