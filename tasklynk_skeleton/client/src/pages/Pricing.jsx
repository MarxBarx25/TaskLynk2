import React from 'react';

export default function Pricing(){
	return (
		<div className="space-y-6">
			<div className="bg-white p-6 rounded shadow">
				<h2 className="text-2xl font-bold text-blue-900">Pricing Plans</h2>
				<p className="text-gray-600 mt-2">Choose a plan that suits your needs. Commission-based and subscription options available.</p>
			</div>
			<div className="grid md:grid-cols-3 gap-4">
				<div className="bg-white p-6 rounded shadow">
					<h4 className="font-semibold">Free</h4>
					<p className="text-sm text-gray-600 mt-2">Basic job posting and bidding (limited support).</p>
				</div>
				<div className="bg-white p-6 rounded shadow border-2 border-blue-900">
					<h4 className="font-semibold">Premium</h4>
					<p className="text-sm text-gray-600 mt-2">Advanced filters, priority support and reduced commission.</p>
				</div>
				<div className="bg-white p-6 rounded shadow">
					<h4 className="font-semibold">Enterprise</h4>
					<p className="text-sm text-gray-600 mt-2">Custom integrations and dedicated account manager.</p>
				</div>
			</div>
		</div>
	);
}
