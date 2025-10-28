const fetch = global.fetch || require('node-fetch');
(async ()=>{
  const base = 'http://localhost:3001/api';
  try{
    console.log('Registering test client...');
    let r = await fetch(base + '/auth/register', { method: 'POST', headers: { 'content-type':'application/json' }, body: JSON.stringify({ email:'smoketest+client@example.com', password:'P@ssw0rd123', role:'client', name:'Smoke Client' }) });
    let j = await r.text();
    console.log('REGISTER status', r.status, j);

    console.log('Logging in test client...');
    r = await fetch(base + '/auth/login', { method: 'POST', headers: { 'content-type':'application/json' }, body: JSON.stringify({ email:'smoketest+client@example.com', password:'P@ssw0rd123' }) });
    j = await r.text();
    console.log('LOGIN status', r.status, j);

    console.log('Fetching jobs list...');
    r = await fetch(base + '/jobs');
    j = await r.text();
    console.log('JOBS GET status', r.status, j.slice(0,500));
  }catch(err){
    console.error('Smoke test error:', err && err.stack ? err.stack : err.message);
    process.exit(1);
  }
})();
