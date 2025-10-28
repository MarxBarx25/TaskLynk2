import { useEffect, useState } from 'react';

function authHeaders(){
  const token = localStorage.getItem('token');
  return { Authorization: `Bearer ${token}`, 'Content-Type':'application/json' };
}

export default function FreelancerDashboard(){
  const [availableJobs, setAvailableJobs] = useState([]);
  const [myBids, setMyBids] = useState([]);
  const user = JSON.parse(localStorage.getItem('user')||'{}');
  const [file, setFile] = useState(null);
  const [uploadJobId, setUploadJobId] = useState('');

  useEffect(()=>{
    fetch('/api/jobs?available=1', { headers: authHeaders() }).then(r=>r.json()).then(setAvailableJobs);
    fetch('/api/bids/me', { headers: authHeaders() }).then(r=>r.json()).then(setMyBids);
  },[]);

  async function bid(jobId){
    const amount = prompt('Bid amount?');
    if(!amount) return;
    const res = await fetch('/api/bids', { method:'POST', headers: authHeaders(), body: JSON.stringify({ job_id: jobId, amount }) });
    if(res.ok){ alert('Bid submitted'); setMyBids([{ job_id: jobId, amount, status:'pending', id: Date.now() }, ...myBids]); }
  }

  return (
    <div style={{padding:24, display:'grid', gap:24}}>
      <h2>Freelancer Dashboard</h2>
      <section>
        <h3>Available Jobs</h3>
        <ul>
          {availableJobs.map(j=> (
            <li key={j.job_id}>{j.title} - {j.status} <button onClick={()=>bid(j.job_id)} style={{marginLeft:8}}>Bid</button></li>
          ))}
        </ul>
      </section>
      <section>
        <h3>My Bids</h3>
        <ul>
          {myBids.map(b=> (<li key={b.id}>{b.job_id} - {b.amount} - {b.status}</li>))}
        </ul>
      </section>
      <section>
        <h3>Upload Deliverable</h3>
        <div style={{display:'flex',gap:8}}>
          <input placeholder="Job ID" value={uploadJobId} onChange={e=>setUploadJobId(e.target.value)} />
          <input type="file" onChange={e=>setFile(e.target.files[0])} />
          <button onClick={async ()=>{
            if(!file || !uploadJobId) return alert('Choose file and job');
            const fd = new FormData();
            fd.append('file', file);
            fd.append('job_id', uploadJobId);
            fd.append('uploader_id', user.user_id);
            const res = await fetch('/api/files/upload', { method:'POST', headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }, body: fd });
            const data = await res.json();
            if(res.ok) alert('Uploaded'); else alert(data.message||'Failed');
          }}>Upload</button>
        </div>
      </section>
    </div>
  );
}


