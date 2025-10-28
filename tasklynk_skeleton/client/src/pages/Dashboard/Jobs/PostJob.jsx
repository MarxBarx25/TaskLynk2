import React, { useState } from 'react';
import { API_BASE } from '../../../utils/constants';

export default function PostJob(){
	const [form, setForm] = useState({ title:'', description:'', category:'', budget:'' });
	const [status, setStatus] = useState(null);
	function onChange(e){ setForm({ ...form, [e.target.name]: e.target.value }); }
		async function onSubmit(e){
			e.preventDefault();
			setStatus('saving');
			try{
				const token = localStorage.getItem('tl_token');
				const res = await fetch(`${API_BASE}/jobs`, { method:'POST', headers:{ 'Content-Type':'application/json', ...(token?{ Authorization: `Bearer ${token}` }: {}) }, body: JSON.stringify(form) });
				const j = await res.json();
				if(res.ok) { setStatus('saved'); } else { setStatus(j.error || 'error'); }
			}catch(err){ setStatus('error'); }
		}
	return (
		<section aria-labelledby="postjob-heading" className="max-w-2xl">
			<h1 id="postjob-heading" className="text-2xl font-semibold mb-4">Post a Job</h1>
			<form onSubmit={onSubmit} className="space-y-4 bg-white p-6 rounded shadow">
				<label className="block">
					<span className="text-sm font-medium">Title</span>
					<input name="title" value={form.title} onChange={onChange} required className="mt-1 block w-full border rounded px-3 py-2" />
				</label>
				<label className="block">
					<span className="text-sm font-medium">Category</span>
					<input name="category" value={form.category} onChange={onChange} className="mt-1 block w-full border rounded px-3 py-2" />
				</label>
				<label className="block">
					<span className="text-sm font-medium">Budget (USD)</span>
					<input name="budget" value={form.budget} onChange={onChange} type="number" className="mt-1 block w-full border rounded px-3 py-2" />
				</label>
				<label className="block">
					<span className="text-sm font-medium">Description</span>
					<textarea name="description" value={form.description} onChange={onChange} rows={6} className="mt-1 block w-full border rounded px-3 py-2" />
				</label>
				<div className="flex items-center gap-3">
					<button type="submit" className="px-4 py-2 bg-blue-900 text-white rounded">Post Job</button>
					{status && <span className="text-sm text-gray-600">{status}</span>}
				</div>
			</form>
		</section>
	);
}
