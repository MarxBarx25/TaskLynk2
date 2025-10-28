import express from 'express';
import fs from 'fs';
import pool from './config/db.js';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import jobRoutes from './routes/jobRoutes.js';
import fileRoutes from './routes/fileRoutes.js';
import bidRoutes from './routes/bidRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import transactionRoutes from './routes/transactionRoutes.js';

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));
// Ensure uploads directory exists
try { fs.mkdirSync('uploads', { recursive: true }); } catch {}

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/files', fileRoutes);
app.use('/api/bids', bidRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/transactions', transactionRoutes);

app.get('/', (req, res) => res.send('TaskLynk API running'));

// Verify database connectivity at startup
(async () => {
  try {
    // simple test query against Postgres/Supabase
    const [rows] = await pool.query('SELECT 1');
    if (rows) console.log('✅ Database connection OK');
  } catch (e) {
    console.error('❌ Database connection FAILED:', e.message);
    console.log('Server will continue running but database operations may fail');
  }
})();

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
