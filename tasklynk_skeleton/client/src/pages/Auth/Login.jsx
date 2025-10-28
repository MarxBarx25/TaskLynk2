import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Login(){
	const [email,setEmail] = useState('');
	const [password,setPassword] = useState('');
	const [err,setErr] = useState(null);
	const navigate = useNavigate();
	const { login } = useAuth();

	async function submit(e){
		e.preventDefault();
		const r = await login({ email, password });
		if(r.ok) return navigate('/');
		setErr(r.error);
	}

	return (
		<div className="max-w-md mx-auto bg-white p-6 rounded shadow">
			<h2 className="text-xl font-semibold mb-4">Login</h2>
			{err && <div className="text-sm text-red-600 mb-2">{err}</div>}
			<form onSubmit={submit} className="space-y-3">
				<input value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email" className="w-full p-3 border rounded" />
				<input value={password} onChange={e=>setPassword(e.target.value)} type="password" placeholder="Password" className="w-full p-3 border rounded" />
				<button className="w-full bg-blue-900 text-white py-2 rounded">Login</button>
			</form>
		</div>
	);
}
