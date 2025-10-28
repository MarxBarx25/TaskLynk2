import db from './config/db.js';
(async ()=> {
  try {
    const [rows] = await db.query('SELECT 1 as ok');
    console.log('DB OK', rows);
    process.exit(0);
  } catch (e) {
    console.error('DB connect error:', e && e.message ? e.message : e);
    console.error(e && e.stack ? e.stack : e);
    process.exit(1);
  }
})();
