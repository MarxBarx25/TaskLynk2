export async function fetchJobs(){ return fetch('/api/jobs').then(r=>r.json()); }
