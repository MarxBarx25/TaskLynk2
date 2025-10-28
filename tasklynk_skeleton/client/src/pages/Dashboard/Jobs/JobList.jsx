import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { API_BASE } from '../../../utils/constants';

export default function JobList(){
	const [jobs, setJobs] = useState([]);
	useEffect(()=>{
		fetch(`${API_BASE}/jobs`).then(r=>r.json()).then(data=>setJobs(data)).catch(()=>setJobs([]));
	},[]);
	return (
		<section aria-labelledby="jobs-heading">
			<h1 id="jobs-heading" className="text-2xl font-semibold mb-4">Open Jobs</h1>
			<div className="grid md:grid-cols-2 gap-4">
				{jobs.length===0 && <div className="p-6 bg-white rounded shadow">No jobs found</div>}
				{jobs.map(job=> (
					<article key={job.id} className="p-6 bg-white rounded shadow">
						<h2 className="text-lg font-medium"><Link to={`/jobs/${job.id}`} className="text-blue-800 hover:underline">{job.title}</Link></h2>
						<p className="text-sm text-gray-600">{job.category} · Budget: {job.budget ? `$${job.budget}` : 'N/A'}</p>
						<p className="mt-3 text-gray-700">{job.description?.slice(0,180)}</p>
						<div className="mt-4">
							<Link to={`/jobs/${job.id}`} className="text-sm text-blue-900 font-medium">View details</Link>
						</div>
					</article>
				))}
			</div>
		</section>
	);
}
