const pool = require('../config/db');

// role -> code map
const ROLE_CODES = {
	admin: 'ADM',
	freelancer: 'FRL',
	client: 'CLT'
};

async function ensureSequenceTable() {
	await pool.query(`CREATE TABLE IF NOT EXISTS sequences (
		id VARCHAR(64) PRIMARY KEY,
		seq BIGINT NOT NULL
	)`);
}

async function getNextRoleSequence(role) {
	const code = ROLE_CODES[role] || role.toUpperCase().slice(0,3);
	const key = `user_seq_${code}`;
	// atomic upsert using transaction
	const conn = await pool.getConnection();
	try {
		await conn.beginTransaction();
		const [rows] = await conn.query('SELECT seq FROM sequences WHERE id = ? FOR UPDATE', [key]);
		let seq = 1;
		if (rows.length) {
			seq = rows[0].seq + 1;
			await conn.query('UPDATE sequences SET seq = ? WHERE id = ?', [seq, key]);
		} else {
			await conn.query('INSERT INTO sequences (id, seq) VALUES (?, ?)', [key, seq]);
		}
		await conn.commit();
		return seq;
	} catch (err) {
		await conn.rollback();
		throw err;
	} finally {
		conn.release();
	}
}

async function generate(role) {
	await ensureSequenceTable();
	const code = ROLE_CODES[role] || role.toUpperCase().slice(0,3);
	const seq = await getNextRoleSequence(role);
	return `${code}#${String(seq).padStart(3,'0')}`;
}

// order number generator
async function generateOrderNumber() {
	await ensureSequenceTable();
	const yearPrefix = new Date().getFullYear();
	const key = `order_seq_${yearPrefix}`;
	const conn = await pool.getConnection();
	try {
		await conn.beginTransaction();
		const [rows] = await conn.query('SELECT seq FROM sequences WHERE id = ? FOR UPDATE', [key]);
		let seq = 1;
		if (rows.length) {
			seq = rows[0].seq + 1;
			await conn.query('UPDATE sequences SET seq = ? WHERE id = ?', [seq, key]);
		} else {
			// start at year + 000001
			seq = 1;
			await conn.query('INSERT INTO sequences (id, seq) VALUES (?, ?)', [key, seq]);
		}
		await conn.commit();
		const padded = String(seq).padStart(6,'0');
		return `Order#${yearPrefix}${padded}`;
	} catch (err) {
		await conn.rollback();
		throw err;
	} finally {
		conn.release();
	}
}

module.exports = { generate, generateOrderNumber };
