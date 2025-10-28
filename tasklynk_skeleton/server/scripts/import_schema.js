const fs = require('fs');
const path = require('path');
const pool = require('../config/db');

async function run() {
  try {
    const candidates = [
      path.join(__dirname, '..', 'database', 'schema.sql'),
      path.join(__dirname, '..', 'database', 'tasklynk_db.sql')
    ];
    let sqlPath = candidates.find(p => fs.existsSync(p));
    if (!sqlPath) {
      console.error('No SQL schema file found in server/database. Expected schema.sql or tasklynk_db.sql');
      process.exit(1);
    }

    console.log('Using SQL file:', sqlPath);
    const raw = fs.readFileSync(sqlPath, 'utf8');

    // naive split on semicolon — works for simple schema files
    const statements = raw
      .split(/;\s*\n/)
      .map(s => s.trim())
      .filter(s => s && !s.startsWith('--'));

    for (const stmt of statements) {
      try {
        console.log('Executing statement...');
        await pool.query(stmt);
      } catch (err) {
        console.error('Statement failed:', err.message);
        // continue to next statement
      }
    }

    console.log('Schema import finished.');
    process.exit(0);
  } catch (err) {
    console.error('Import failed:', err.message);
    process.exit(1);
  }
}

run();
