import { useEffect, useState } from 'react';

function authHeaders(){
  const token = localStorage.getItem('token');
  return { Authorization: `Bearer ${token}` };
}

export default function AdminDashboard(){
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [transactions, setTransactions] = useState([]);

  useEffect(()=>{
    fetch('/api/users', { headers: authHeaders() }).then(r=>r.json()).then(setUsers);
    fetch('/api/jobs', { headers: authHeaders() }).then(r=>r.json()).then(setJobs);
    fetch('/api/transactions', { headers: authHeaders() }).then(r=>r.json()).then(d=>setTransactions(d || []));
  },[]);

  async function approve(userId){
    const res = await fetch(`/api/users/approvals/approve/${userId}`, { method:'POST', headers:{...authHeaders(), 'Content-Type':'application/json'} });
    if(res.ok){ setUsers(u=>u.map(x=>x.user_id===userId?{...x,status:'approved'}:x)); }
  }

  return (
    <div style={{padding:24}}>
      <h2>Admin Dashboard</h2>
      <section>
        <h3>Users</h3>
        <ul>
          {users.map(u=> (
            <li key={u.user_id}>
              {u.name} - {u.email} - {u.role} - {u.status}
              {u.status==='pending' && (<button onClick={()=>approve(u.user_id)} style={{marginLeft:8}}>Approve</button>)}
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h3>Jobs</h3>
        <ul>
          {jobs.map(j=> (<li key={j.job_id}>{j.title} - {j.status}</li>))}
        </ul>
      </section>
      <section>
        <h3>Transactions</h3>
        <div>{transactions.length} records</div>
      </section>
    </div>
  );
}


