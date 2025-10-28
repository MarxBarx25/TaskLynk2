import express from 'express';
import { upload, uploadFileHandler } from '../controllers/fileController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
const router = express.Router();
router.post('/upload', requireAuth, upload.single('file'), uploadFileHandler);
export default router;
