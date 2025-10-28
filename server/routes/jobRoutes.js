import express from 'express';
import { postJob, listJobs, getJobDetails, assignJob } from '../controllers/jobController.js';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';
const router = express.Router();

router.post('/', requireAuth, requireRole('client','admin'), postJob);
router.get('/', requireAuth, listJobs);
router.get('/:job_id', requireAuth, getJobDetails);
router.post('/:job_id/assign', requireAuth, requireRole('client','admin'), assignJob);
export default router;
