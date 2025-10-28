const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

async function run() {
  try {
    const url = process.env.DATABASE_URL || process.env.MYSQL_URL;
    if (!url) {
      console.error('Please set DATABASE_URL environment variable (mysql://user:pass@host:port/db)');
      process.exit(1);
    }

    const parsed = new URL(url);
    const user = decodeURIComponent(parsed.username);
    const password = decodeURIComponent(parsed.password);
    const host = parsed.hostname;
    const port = parsed.port ? parseInt(parsed.port, 10) : 3306;

    console.log('Connecting to', host + ':' + port, 'as', user);

    // connect WITHOUT specifying database so CREATE DATABASE / USE work
    const conn = await mysql.createConnection({ host, user, password, port, multipleStatements: true });

    // determine desired database name from URL path or default
    const dbName = parsed.pathname && parsed.pathname.length > 1 ? decodeURIComponent(parsed.pathname.slice(1)) : 'tasklynk_db';
    console.log('Target database:', dbName);

    // create database if missing, then switch to it
    try {
      await conn.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
      await conn.query(`USE \`${dbName}\``);
    } catch (err) {
      console.error('Failed to create/use database:', err && err.message);
      // continue — some managed DBs may not allow CREATE DATABASE, we'll attempt to USE anyway
      try { await conn.query(`USE \`${dbName}\``); } catch (e) { console.error('USE failed:', e && e.message); }
    }

    const sqlPath = path.join(__dirname, '..', 'database', 'schema.sql');
    if (!fs.existsSync(sqlPath)) {
      console.error('Schema file not found at', sqlPath);
      process.exit(1);
    }

  const raw = fs.readFileSync(sqlPath, 'utf8');
  console.log('SQL file size:', raw.length);
  const semis = (raw.match(/;/g) || []).length;
  console.log('Semicolons in file:', semis);
  console.log('Preview:\n', raw.slice(0,800));
    // split on semicolon + newline (simple but works for this schema)
    const statements = raw.split(';')
      .map(s => s.trim())
      .filter(s => s && !s.startsWith('--') && !s.startsWith('/*'));

    console.log('Parsed', statements.length, 'statements.');
    // debug first few
    statements.slice(0,5).forEach((st,i)=>console.log('STMT['+i+']:', st.split('\n')[0].slice(0,120)));

    for (let stmt of statements) {
      try {
        // MySQL doesn't support CREATE INDEX IF NOT EXISTS — strip the IF NOT EXISTS
        if (/^CREATE INDEX IF NOT EXISTS/i.test(stmt)) {
          stmt = stmt.replace(/IF NOT EXISTS/i, '');
        }
        console.log('> ', stmt.split('\n')[0].slice(0,120));
        await conn.query(stmt);
      } catch (err) {
        console.error('Statement error:', err.code, err.sqlMessage || err.message);
      }
    }

    console.log('Done importing schema.');
    await conn.end();
    process.exit(0);
  } catch (err) {
    console.error('Import failed:', err && err.stack ? err.stack : err.message || err);
    process.exit(1);
  }
}

run();
