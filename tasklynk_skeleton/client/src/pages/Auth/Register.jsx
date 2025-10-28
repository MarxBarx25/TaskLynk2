import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Register(){
	const [email,setEmail] = useState('');
	const [password,setPassword] = useState('');
	const [role,setRole] = useState('freelancer');
	const [name,setName] = useState('');
	const [msg,setMsg] = useState(null);
	const navigate = useNavigate();
	const { register } = useAuth();

	async function submit(e){
		e.preventDefault();
		const r = await register({ email, password, role, name });
		if(r.ok){
			setMsg('Registration successful. If your account requires approval you will receive an email.');
			setTimeout(()=>navigate('/login'), 1200);
		} else {
			setMsg(r.data?.error || 'Registration failed');
		}
	}

	return (
		<div className="max-w-md mx-auto bg-white p-6 rounded shadow">
			<h2 className="text-xl font-semibold mb-4">Create an account</h2>
			{msg && <div className="text-sm text-gray-700 mb-2">{msg}</div>}
			<form onSubmit={submit} className="space-y-3">
				<input value={name} onChange={e=>setName(e.target.value)} placeholder="Full name" className="w-full p-3 border rounded" />
				<input value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email" className="w-full p-3 border rounded" />
				<input value={password} onChange={e=>setPassword(e.target.value)} type="password" placeholder="Password" className="w-full p-3 border rounded" />
				<select value={role} onChange={e=>setRole(e.target.value)} className="w-full p-3 border rounded">
					<option value="freelancer">Freelancer</option>
					<option value="client">Client</option>
					<option value="admin">Admin</option>
				</select>
				<button className="w-full bg-orange-400 text-white py-2 rounded">Register</button>
			</form>
		</div>
	);
}
