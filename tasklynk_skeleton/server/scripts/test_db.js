const pool = require('../config/db');
(async function(){
  try{
    const [rows] = await pool.query('SELECT 1 AS ok');
    console.log('DB test query result:', rows);
    process.exit(0);
  }catch(err){
    const util = require('util');
    console.error('DB test failed:');
    console.error('error.code=', err && err.code);
    console.error('error.errno=', err && err.errno);
    console.error('error.sqlMessage=', err && err.sqlMessage);
    console.error('full error:', util.inspect(err, { depth: null }));
    process.exit(1);
  }
})();
