import React from 'react';

export default function Features(){
	return (
		<div className="space-y-6">
			<div className="bg-white p-6 rounded shadow">
				<h2 className="text-2xl font-bold text-blue-900">Platform Features</h2>
				<p className="text-gray-600 mt-2">Tools built to help you manage freelance work from end-to-end.</p>
			</div>
			<div className="grid md:grid-cols-3 gap-4">
				<div className="bg-white p-6 rounded shadow">
					<h4 className="font-semibold">Job Management</h4>
					<p className="text-sm text-gray-600 mt-2">Post jobs, approve them and track status through a timeline.</p>
				</div>
				<div className="bg-white p-6 rounded shadow">
					<h4 className="font-semibold">Real-time Messaging</h4>
					<p className="text-sm text-gray-600 mt-2">Chat between clients and freelancers with file attachments.</p>
				</div>
				<div className="bg-white p-6 rounded shadow">
					<h4 className="font-semibold">Payments & Escrow</h4>
					<p className="text-sm text-gray-600 mt-2">Secure transactions, commission controls and payout options.</p>
				</div>
			</div>
		</div>
	);
}
