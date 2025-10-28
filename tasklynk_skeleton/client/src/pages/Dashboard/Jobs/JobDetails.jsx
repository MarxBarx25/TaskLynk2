import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { API_BASE } from '../../../utils/constants';

export default function JobDetails(){
	const { id } = useParams();
	const [job, setJob] = useState(null);
	useEffect(()=>{
		fetch(`${API_BASE}/jobs/${id}`).then(r=>r.json()).then(data=>setJob(data)).catch(()=>setJob(null));
	},[id]);
	if (!job) return <div className="p-6 bg-white rounded shadow">Loading...</div>;
	return (
		<article className="p-6 bg-white rounded shadow">
			<h1 className="text-2xl font-semibold">{job.title}</h1>
			<p className="text-sm text-gray-600">{job.category} · Budget: {job.budget ? `$${job.budget}` : 'N/A'}</p>
			<div className="mt-4 text-gray-800">{job.description}</div>
			<section className="mt-6">
				<h2 className="font-medium">Bids</h2>
				{job.bids && job.bids.length ? (
					<ul className="mt-2">
						{job.bids.map(b=> (
							<li key={b.id} className="py-2 border-b">{b.freelancer_user_id || b.freelancer_id} — ${b.amount} — {b.delivery_days} days</li>
						))}
					</ul>
				) : <div className="text-sm text-gray-600 mt-2">No bids yet</div>}
			</section>
		</article>
	);
}
