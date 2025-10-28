import express from 'express';
import { getPendingApprovals, approveUser, listUsers, getUser, updateUser, updateUserStatus } from '../controllers/userController.js';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';
const router = express.Router();

router.get('/', requireAuth, requireRole('admin'), listUsers);
router.get('/:id', requireAuth, getUser);
router.put('/:id', requireAuth, updateUser);
router.put('/:id/status', requireAuth, requireRole('admin'), updateUserStatus);
router.get('/approvals/pending', requireAuth, requireRole('admin'), getPendingApprovals);
router.post('/approvals/approve/:user_id', requireAuth, requireRole('admin'), approveUser);

export default router;
