const mysql = require('mysql2/promise');
require('dotenv').config();

// Support full DATABASE_URL (e.g. mysql://user:pass@host:port/dbname)
// or individual env vars: DB_HOST, DB_USER, DB_PASSWORD, DB_NAME, DB_PORT
function buildConfigFromEnv() {
  const defaults = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'MySQLTaskLynk@2025',
    database: process.env.DB_NAME || 'tasklynk_db',
    port: process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  };

  const urlSources = [process.env.DATABASE_URL, process.env.DATABASE_URI, process.env.RAILWAY_DATABASE_URL, process.env.MYSQL_URL];
  const dbUrl = urlSources.find(Boolean);
  if (!dbUrl) return defaults;

  try {
    const parsed = new URL(dbUrl);
    // pathname may start with '/'
    const dbName = parsed.pathname && parsed.pathname.length > 1 ? decodeURIComponent(parsed.pathname.slice(1)) : defaults.database;
    return {
      host: parsed.hostname || defaults.host,
      port: parsed.port ? parseInt(parsed.port, 10) : defaults.port,
      user: parsed.username ? decodeURIComponent(parsed.username) : defaults.user,
      password: parsed.password ? decodeURIComponent(parsed.password) : defaults.password,
      database: dbName,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    };
  } catch (err) {
    console.warn('Failed to parse DATABASE_URL, falling back to individual env vars:', err.message);
    return defaults;
  }
}

const pool = mysql.createPool(buildConfigFromEnv());

module.exports = pool;
