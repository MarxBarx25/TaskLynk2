import express from 'express';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';
import { createTransaction, listTransactions } from '../controllers/transactionController.js';

const router = express.Router();

router.post('/', requireAuth, requireRole('admin','client'), createTransaction);
router.get('/', requireAuth, requireRole('admin'), listTransactions);

export default router;


