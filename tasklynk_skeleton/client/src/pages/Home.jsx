import React from 'react';
import { Link } from 'react-router-dom';

export default function Home(){
	return (
		<div className="space-y-8">
			<section className="bg-white rounded shadow p-8">
				<div className="grid md:grid-cols-2 gap-6 items-center">
					<div>
						<h1 className="text-3xl font-bold text-blue-900">Smart Freelance Management Made Simple</h1>
						<p className="mt-4 text-gray-600">Post jobs, get bids, manage deliveries and handle payments — all in one place.</p>
						<div className="mt-6 flex gap-3">
							<Link to="/register" className="px-4 py-2 bg-orange-400 text-white rounded">Get Started</Link>
							<Link to="/features" className="px-4 py-2 border rounded">How it works</Link>
						</div>
					</div>
					<div>
						<div className="h-56 bg-gradient-to-br from-blue-50 to-orange-50 rounded flex items-center justify-center text-blue-900">Illustration placeholder</div>
					</div>
				</div>
			</section>

			<section className="grid md:grid-cols-3 gap-4">
				<div className="bg-white p-6 rounded shadow">
					<h3 className="font-semibold">Post Jobs</h3>
					<p className="text-sm text-gray-600 mt-2">Create detailed job posts and receive bids from qualified freelancers.</p>
				</div>
				<div className="bg-white p-6 rounded shadow">
					<h3 className="font-semibold">Secure Payments</h3>
					<p className="text-sm text-gray-600 mt-2">Escrow and payout management with commission settings.</p>
				</div>
				<div className="bg-white p-6 rounded shadow">
					<h3 className="font-semibold">Admin Controls</h3>
					<p className="text-sm text-gray-600 mt-2">Approve users, assign jobs and manage disputes from the Admin panel.</p>
				</div>
			</section>
		</div>
	);
}
