const pool = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const idGen = require('../services/idGeneratorService');

const JWT_SECRET = process.env.JWT_SECRET || 'tasklynk_secret';

async function register(req, res) {
	const { email, password, role, name } = req.body;
	if (!email || !password || !role) return res.status(400).json({ error: 'email, password and role are required' });

	// registration cap check (exclude removed)
	const [countRows] = await pool.query("SELECT COUNT(*) as cnt FROM users WHERE status != 'removed'");
	const total = countRows[0].cnt || 0;
	const maxRegs = parseInt(process.env.MAX_REGISTRATIONS || '100', 10);
	if (total >= maxRegs) return res.status(403).json({ error: 'Registration cap reached' });

	// admin slot check
	if (role === 'admin') {
		const adminSlots = parseInt(process.env.ADMIN_SLOTS || '10', 10);
		const [admRows] = await pool.query("SELECT COUNT(*) as cnt FROM users WHERE role='admin' AND status!='removed'");
		const admCount = admRows[0].cnt || 0;
		if (admCount >= adminSlots) return res.status(403).json({ error: 'Admin slots full' });
	}

	// unique email
	const [rows] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
	if (rows.length) return res.status(409).json({ error: 'Email already registered' });

	const password_hash = await bcrypt.hash(password, 10);

	// generate user_id
	const user_id = await idGen.generate(role);

	// auto-approve logic
	const autoApproveAdmins = (process.env.AUTO_APPROVE_ADMINS || 'true') === 'true';
	const autoApproveUsers = (process.env.AUTO_APPROVE_USERS || 'false') === 'true';
	let status = 'pending';
	if (role === 'admin' && autoApproveAdmins) status = 'approved';
	if ((role === 'client' || role === 'freelancer') && autoApproveUsers) status = 'approved';

	const now = new Date();
	const insertSql = `INSERT INTO users (user_id, email, password_hash, role, status, name, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?)`;
	const [result] = await pool.query(insertSql, [user_id, email, password_hash, role, status, name || null, now, now]);

	// log approval if auto
	if (status === 'approved') {
		await pool.query('INSERT INTO approvals_log (user_id, admin_id, action, timestamp) VALUES (?,?,?,?)', [result.insertId, null, 'approved', new Date()]);
	}

	res.json({ ok: true, user_id, status });
}

async function login(req, res) {
	const { email, password } = req.body;
	if (!email || !password) return res.status(400).json({ error: 'email and password required' });

	const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
	if (!rows.length) return res.status(401).json({ error: 'Invalid credentials' });

	const user = rows[0];
	const ok = await bcrypt.compare(password, user.password_hash || '');
	if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

	if (user.status === 'pending') return res.status(403).json({ error: 'Account pending approval' });
	if (user.status === 'rejected') return res.status(403).json({ error: 'Account rejected' });

	const token = jwt.sign({ id: user.id, user_id: user.user_id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
	res.json({ ok: true, token, user: { user_id: user.user_id, email: user.email, role: user.role } });
}

module.exports = { register, login };
