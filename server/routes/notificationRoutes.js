import express from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import { getNotifications, createNotification } from '../controllers/notificationController.js';

const router = express.Router();

router.get('/:user_id', requireAuth, getNotifications);
router.post('/', requireAuth, createNotification);

export default router;


