const pool = require('../config/db');
const idGen = require('../services/idGeneratorService');

async function list(req, res) {
	try {
		const [rows] = await pool.query(`SELECT j.*, u.user_id as client_user_id FROM jobs j LEFT JOIN users u ON j.client_id = u.id ORDER BY j.created_at DESC`);
		res.json(rows);
	} catch (err) {
		console.error(err);
		res.status(500).json({ error: 'server error' });
	}
}

async function getOne(req, res) {
	try {
		const id = parseInt(req.params.id, 10);
		const [rows] = await pool.query('SELECT j.*, u.user_id as client_user_id FROM jobs j LEFT JOIN users u ON j.client_id = u.id WHERE j.id = ?', [id]);
		if (!rows.length) return res.status(404).json({ error: 'Not found' });
		const job = rows[0];
		const [bids] = await pool.query('SELECT b.*, u.user_id as freelancer_user_id FROM bids b LEFT JOIN users u ON b.freelancer_id = u.id WHERE b.job_id = ? ORDER BY b.created_at DESC', [id]);
		job.bids = bids;
		res.json(job);
	} catch (err) {
		console.error(err);
		res.status(500).json({ error: 'server error' });
	}
}

async function create(req, res) {
	try {
		if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
		if (req.user.role !== 'client') return res.status(403).json({ error: 'Only clients can post jobs' });
		const { title, description, category, budget, deadline } = req.body;
		const order_number = await idGen.generateOrderNumber();
		const now = new Date();
		const [result] = await pool.query('INSERT INTO jobs (order_number, client_id, title, description, category, budget, deadline, status, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?)', [order_number, req.user.id, title, description, category || null, budget || null, deadline || null, 'posted', now, now]);
		const [rows] = await pool.query('SELECT * FROM jobs WHERE id = ?', [result.insertId]);
		res.json(rows[0]);
	} catch (err) {
		console.error(err);
		res.status(500).json({ error: 'server error' });
	}
}

async function placeBid(req, res) {
	try {
		if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
		if (req.user.role !== 'freelancer') return res.status(403).json({ error: 'Only freelancers can bid' });
		const jobId = parseInt(req.params.id, 10);
		const { amount, delivery_days, message } = req.body;
		const now = new Date();
		await pool.query('INSERT INTO bids (job_id, freelancer_id, amount, delivery_days, message, status, created_at) VALUES (?,?,?,?,?,? ,?)', [jobId, req.user.id, amount, delivery_days, message || null, 'active', now]);
		res.json({ ok: true });
	} catch (err) {
		console.error(err);
		res.status(500).json({ error: 'server error' });
	}
}

async function assign(req, res) {
	try {
		if (!req.user || req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
		const jobId = parseInt(req.params.id, 10);
		const { freelancer_id } = req.body; // this is user.id
		await pool.query("UPDATE jobs SET assigned_freelancer_id = ?, status = 'assigned' WHERE id = ?", [freelancer_id, jobId]);
		res.json({ ok: true });
	} catch (err) {
		console.error(err);
		res.status(500).json({ error: 'server error' });
	}
}

module.exports = { list, getOne, create, placeBid, assign };
