import { useEffect, useState } from 'react';

function authHeaders(){
  const token = localStorage.getItem('token');
  return { Authorization: `Bearer ${token}`, 'Content-Type':'application/json' };
}

export default function ClientDashboard(){
  const user = JSON.parse(localStorage.getItem('user')||'{}');
  const [jobs, setJobs] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [budget, setBudget] = useState('');
  const [deadline, setDeadline] = useState('');

  useEffect(()=>{
    if(!user.user_id) return;
    fetch(`/api/jobs?client_id=${user.user_id}`, { headers: authHeaders() }).then(r=>r.json()).then(setJobs);
  },[]);

  async function postJob(e){
    e.preventDefault();
    const res = await fetch('/api/jobs', { method:'POST', headers: authHeaders(), body: JSON.stringify({ client_id: user.user_id, title, description, budget, deadline }) });
    const data = await res.json();
    if(res.ok){
      alert('Job posted');
      setJobs([{ job_id: data.job_id, title, status: 'posted' }, ...jobs]);
      setTitle(''); setDescription(''); setBudget(''); setDeadline('');
    }else{
      alert(data.message || 'Failed');
    }
  }

  return (
    <div style={{padding:24, display:'grid', gap:24}}>
      <h2>Client Dashboard</h2>
      <section>
        <h3>Post a Job</h3>
        <form onSubmit={postJob} style={{display:'grid',gap:8}}>
          <input placeholder="Title" value={title} onChange={e=>setTitle(e.target.value)} />
          <textarea placeholder="Description" value={description} onChange={e=>setDescription(e.target.value)} />
          <input placeholder="Budget" value={budget} onChange={e=>setBudget(e.target.value)} />
          <input placeholder="Deadline" value={deadline} onChange={e=>setDeadline(e.target.value)} />
          <button>Post</button>
        </form>
      </section>
      <section>
        <h3>My Jobs</h3>
        <ul>
          {jobs.map(j=> (<li key={j.job_id}>{j.title} - {j.status}</li>))}
        </ul>
      </section>
      <section>
        <h3>Accept/Reject Bids (enter Bid ID)</h3>
        <BidDecision />
      </section>
    </div>
  );
}

function BidDecision(){
  const [bidId, setBidId] = useState('');
  const [status, setStatus] = useState('accepted');
  async function submit(){
    const res = await fetch(`/api/bids/${bidId}/status`, { method:'PUT', headers: authHeaders(), body: JSON.stringify({ status }) });
    const data = await res.json();
    if(res.ok) alert('Updated'); else alert(data.message||'Error');
  }
  return (
    <div style={{display:'flex',gap:8}}>
      <input placeholder="Bid ID" value={bidId} onChange={e=>setBidId(e.target.value)} />
      <select value={status} onChange={e=>setStatus(e.target.value)}>
        <option value="accepted">Accept</option>
        <option value="rejected">Reject</option>
      </select>
      <button onClick={submit}>Update</button>
    </div>
  );
}


