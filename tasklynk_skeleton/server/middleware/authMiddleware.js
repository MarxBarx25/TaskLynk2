const jwt = require('jsonwebtoken');
const pool = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'tasklynk_secret';

module.exports = async (req, res, next) => {
	const auth = req.headers.authorization;
	if (!auth || !auth.startsWith('Bearer ')) return res.status(401).json({ error: 'Unauthorized' });
	const token = auth.split(' ')[1];
	try {
		const payload = jwt.verify(token, JWT_SECRET);
		// load user basic info
		const [rows] = await pool.query('SELECT id, user_id, email, role, status FROM users WHERE id = ?', [payload.id]);
		if (!rows.length) return res.status(401).json({ error: 'Unauthorized' });
		req.user = rows[0];
		next();
	} catch (err) {
		return res.status(401).json({ error: 'Invalid token' });
	}
};
