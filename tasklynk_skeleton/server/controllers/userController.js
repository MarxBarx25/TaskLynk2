const pool = require('../config/db');

async function me(req, res) {
	if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
	res.json({ user: req.user });
}

async function pendingApprovals(req, res) {
	if (!req.user || req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
	const [rows] = await pool.query("SELECT id, user_id, email, role, name, created_at FROM users WHERE status='pending'");
	res.json(rows);
}

async function approveUser(req, res) {
	if (!req.user || req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
	const userId = parseInt(req.params.id, 10);
	const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [userId]);
	if (!rows.length) return res.status(404).json({ error: 'User not found' });
	await pool.query("UPDATE users SET status='approved' WHERE id = ?", [userId]);
	await pool.query('INSERT INTO approvals_log (user_id, admin_id, action, timestamp) VALUES (?,?,?,?)', [userId, req.user.id, 'approved', new Date()]);
	res.json({ ok: true });
}

async function removeUser(req, res) {
	if (!req.user || req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
	const userId = parseInt(req.params.id, 10);
	const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [userId]);
	if (!rows.length) return res.status(404).json({ error: 'User not found' });
	await pool.query("UPDATE users SET status='removed', email = CONCAT('removed+',id,'@removed.local') WHERE id = ?", [userId]);
	res.json({ ok: true });
}

module.exports = { me, pendingApprovals, approveUser, removeUser };
