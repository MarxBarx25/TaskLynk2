import pool from '../config/db.js';

export async function createTransaction(req, res) {
  try {
    const { job_id, amount, payer_id, payee_id, status } = req.body;
    if (!job_id || !amount || !payer_id || !payee_id) return res.status(400).json({ message: 'Missing fields' });
    await pool.query('INSERT INTO transactions (job_id, amount, payer_id, payee_id, status) VALUES (?, ?, ?, ?, ?)', [job_id, amount, payer_id, payee_id, status || 'initiated']);
    res.status(201).json({ message: 'Transaction recorded' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
}

export async function listTransactions(req, res) {
  try {
    const [rows] = await pool.query('SELECT id, job_id, amount, payer_id, payee_id, status, created_at FROM transactions ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
}


