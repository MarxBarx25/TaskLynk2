import { useEffect, useState } from 'react';

function authHeaders(){
  const token = localStorage.getItem('token');
  return { Authorization: `Bearer ${token}`, 'Content-Type':'application/json' };
}

export default function Profile(){
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')||'{}'));
  const [name, setName] = useState(user.name || '');
  const [email, setEmail] = useState(user.email || '');
  const [password, setPassword] = useState('');

  async function save(e){
    e.preventDefault();
    const res = await fetch(`/api/users/${user.user_id}`, { method:'PUT', headers: authHeaders(), body: JSON.stringify({ name, email, password: password || undefined }) });
    const data = await res.json();
    if(res.ok){
      alert('Profile updated');
      const updated = { ...user, name, email };
      localStorage.setItem('user', JSON.stringify(updated));
      setUser(updated);
      setPassword('');
    }else{
      alert(data.message || 'Failed');
    }
  }

  return (
    <form onSubmit={save} style={{padding:24,display:'grid',gap:12}}>
      <h2>Profile</h2>
      <div>Role: {user.role}</div>
      <input placeholder="Full Name" value={name} onChange={e=>setName(e.target.value)} />
      <input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
      <input placeholder="New Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
      <button>Save</button>
    </form>
  );
}


