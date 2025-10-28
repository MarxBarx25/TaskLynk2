import React from 'react';
import { useAuth } from '../../context/AuthContext';

export default function FreelancerDashboard(){
	const { user } = useAuth();
	return (
		<div>
			<h2 className="text-2xl font-bold text-blue-900">Freelancer Dashboard</h2>
			<p className="text-gray-600">Welcome {user?.user_id}</p>
			<div className="grid md:grid-cols-3 gap-4 mt-4">
				<div className="bg-white p-4 rounded shadow">Current Projects: 0</div>
				<div className="bg-white p-4 rounded shadow">My Bids: 0</div>
				<div className="bg-white p-4 rounded shadow">Earnings: $0.00</div>
			</div>
		</div>
	);
}
