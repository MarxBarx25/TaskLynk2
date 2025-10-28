import pool from '../config/db.js';
import { generateOrderNumber } from '../services/idGeneratorService.js';

export async function postJob(req, res) {
  try {
    const { client_id, title, description, budget, deadline } = req.body;
    if (!client_id || !title) return res.status(400).json({ message: 'Missing fields' });
    const job_id = await generateOrderNumber();
    await pool.query('INSERT INTO jobs (job_id, client_id, title, description, budget, deadline, status) VALUES (?, ?, ?, ?, ?, ?, ?)', [job_id, client_id, title, description, budget || 0, deadline || null, 'posted']);
    res.status(201).json({ message: 'Job posted', job_id });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
}

export async function assignJob(req, res) {
  try {
    const { job_id } = req.params;
    const { freelancer_id } = req.body;
    await pool.query('UPDATE jobs SET assigned_to = ?, status = ? WHERE job_id = ?', [freelancer_id, 'assigned', job_id]);
    res.json({ message: 'Assigned' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
}

export async function getJobDetails(req, res) {
  try {
    const { job_id } = req.params;
    const [rows] = await pool.query('SELECT * FROM jobs WHERE job_id = ?', [job_id]);
    res.json(rows[0] || null);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
}

export async function listJobs(req, res) {
  try {
    const { client_id, available } = req.query;
    let sql = 'SELECT * FROM jobs';
    const params = [];
    const where = [];
    if (client_id) { where.push('client_id = ?'); params.push(client_id); }
    if (available) { where.push("status IN ('posted','approved')"); }
    if (where.length) sql += ' WHERE ' + where.join(' AND ');
    sql += ' ORDER BY created_at DESC';
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
}
