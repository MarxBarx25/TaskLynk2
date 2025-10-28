import db from '../config/db.js';

export async function generateUserId(roleCode) {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [rows] = await conn.query('SELECT last_val FROM sequences WHERE name = ? FOR UPDATE', [roleCode]);
    if (!rows.length) throw new Error('Sequence not found');
    const last = rows[0].last_val + 1;
    await conn.query('UPDATE sequences SET last_val = ? WHERE name = ?', [last, roleCode]);
    await conn.commit();
    const padded = String(last).padStart(3, '0');
    return `${roleCode}#${padded}`;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function generateOrderNumber() {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [rows] = await conn.query("SELECT last_val FROM sequences WHERE name = 'ORDER' FOR UPDATE");
    const last = rows[0].last_val + 1;
    await conn.query('UPDATE sequences SET last_val = ? WHERE name = ?', [last, 'ORDER']);
    await conn.commit();
    return `Order#${String(last)}`;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}
