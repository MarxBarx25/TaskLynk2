import pool from '../config/db.js';

export async function getNotifications(req, res) {
  try {
    const { user_id } = req.params;
    const [rows] = await pool.query('SELECT id, user_id, title, message, is_read, created_at FROM notifications WHERE user_id = ? ORDER BY created_at DESC', [user_id]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
}

export async function createNotification(req, res) {
  try {
    const { user_id, title, message } = req.body;
    if (!user_id || !title) return res.status(400).json({ message: 'Missing fields' });
    await pool.query('INSERT INTO notifications (user_id, title, message, is_read) VALUES (?, ?, ?, 0)', [user_id, title, message || '']);
    res.status(201).json({ message: 'Notification created' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
}


