import pool from '../config/db.js';

export async function createBid(req, res) {
  try {
    const { job_id, amount, message } = req.body;
    const bidder_id = req.user.user_id;
    if (!job_id || !amount) return res.status(400).json({ message: 'Missing fields' });
    await pool.query('INSERT INTO bids (job_id, bidder_id, amount, message, status) VALUES (?, ?, ?, ?, ?)', [job_id, bidder_id, amount, message || '', 'pending']);
    res.status(201).json({ message: 'Bid submitted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
}

export async function updateBidStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body; // accepted/rejected
    await pool.query('UPDATE bids SET status = ? WHERE id = ?', [status, id]);
    res.json({ message: 'Bid status updated' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
}

export async function listMyBids(req, res) {
  try {
    const user_id = req.user.user_id;
    const [rows] = await pool.query('SELECT * FROM bids WHERE bidder_id = ? ORDER BY created_at DESC', [user_id]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
}


