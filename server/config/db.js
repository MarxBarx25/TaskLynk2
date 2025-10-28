import { Pool } from 'pg';
import dotenv from 'dotenv';
dotenv.config();

// Use DATABASE_URL (Supabase) if provided, otherwise fall back to individual env vars
const connectionString = process.env.DATABASE_URL || undefined;

const useSsl = (process.env.PGSSLMODE || '').toLowerCase() === 'require' || !!process.env.DATABASE_URL;

const pool = new Pool({
  connectionString,
  host: process.env.PGHOST || process.env.MYSQLHOST,
  port: process.env.PGPORT || process.env.MYSQLPORT,
  user: process.env.PGUSER || process.env.MYSQLUSER,
  password: process.env.PGPASSWORD || process.env.MYSQLPASSWORD,
  database: process.env.PGDATABASE || process.env.MYSQLDATABASE,
  max: 10,
  ssl: useSsl ? { rejectUnauthorized: false } : undefined
});

// Helper to convert MySQL-style ? placeholders to Postgres $1, $2, ...
function convertPlaceholders(sql) {
  let i = 0;
  return sql.replace(/\?/g, () => `\$${++i}`);
}

// Query wrapper: returns [rows, result] to mimic mysql2/promise behavior used in codebase
async function query(sql, params = []) {
  const converted = convertPlaceholders(sql);
  const result = await pool.query(converted, params);
  return [result.rows, result];
}

// getConnection - returns a connection-like object with transaction helpers used by idGeneratorService
async function getConnection() {
  const client = await pool.connect();
  return {
    beginTransaction: async () => { await client.query('BEGIN'); },
    query: async (sql, params = []) => {
      const converted = convertPlaceholders(sql);
      const res = await client.query(converted, params);
      return [res.rows, res];
    },
    commit: async () => { await client.query('COMMIT'); },
    rollback: async () => { await client.query('ROLLBACK'); },
    release: () => { client.release(); }
  };
}

export default {
  query,
  getConnection,
  _rawPool: pool
};
