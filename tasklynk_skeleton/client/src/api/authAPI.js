export async function login(credentials){ return fetch('/api/auth/login',{method:'POST',body:JSON.stringify(credentials)}).then(r=>r.json()); }
