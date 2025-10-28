import React from 'react';

export default function FAQ(){
	return (
		<div className="bg-white p-6 rounded shadow">
			<h2 className="text-2xl font-bold text-blue-900">Help Center / FAQ</h2>
			<div className="mt-4 space-y-3 text-sm text-gray-600">
				<div>
					<strong>How do I post a job?</strong>
					<p className="mt-1">Register as a client, go to Post Job and fill the form.</p>
				</div>
				<div>
					<strong>How do payments work?</strong>
					<p className="mt-1">Payments go to escrow and are released on delivery approval.</p>
				</div>
			</div>
		</div>
	);
}
