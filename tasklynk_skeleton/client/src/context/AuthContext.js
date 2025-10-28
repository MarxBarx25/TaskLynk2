import React, { createContext, useContext, useState, useEffect } from 'react';
import { API_BASE } from '../utils/constants';

const AuthContext = createContext(null);

export function AuthProvider({ children }){
	const [user, setUser] = useState(() => {
		try { return JSON.parse(localStorage.getItem('tl_user')); } catch { return null; }
	});

	useEffect(()=>{
		const tok = localStorage.getItem('tl_token');
		if(!tok) return;
		// token presence assumed valid for frontend prototype; backend validates.
	},[]);

	function save(userObj, token){
		setUser(userObj);
		localStorage.setItem('tl_user', JSON.stringify(userObj));
		if(token) localStorage.setItem('tl_token', token);
	}

	function logout(){
		setUser(null);
		localStorage.removeItem('tl_user');
		localStorage.removeItem('tl_token');
	}

	async function login(credentials){
		const res = await fetch(`${API_BASE}/auth/login`, {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(credentials)});
		const data = await res.json();
		if(res.ok && data.token){
			save(data.user, data.token);
			return { ok: true };
		}
		return { ok: false, error: data.error || 'Login failed' };
	}

	async function register(payload){
		const res = await fetch(`${API_BASE}/auth/register`, {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload)});
		const data = await res.json();
		return { ok: res.ok, data };
	}

	// helper for API calls that need auth
	async function apiFetch(path, opts = {}){
		const token = localStorage.getItem('tl_token');
		const headers = opts.headers ? { ...opts.headers } : {};
		if (token) headers['Authorization'] = `Bearer ${token}`;
		const res = await fetch(`${API_BASE}${path}`, { ...opts, headers });
		let data;
		try { data = await res.json(); } catch(e){ data = null; }
		return { ok: res.ok, status: res.status, data };
	}

	return <AuthContext.Provider value={{ user, login, register, logout, apiFetch }}>{children}</AuthContext.Provider>;
}

export function useAuth(){ return useContext(AuthContext); }

export { AuthContext };
