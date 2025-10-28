export async function fetchUsers(){ return fetch('/api/users').then(r=>r.json()); }
