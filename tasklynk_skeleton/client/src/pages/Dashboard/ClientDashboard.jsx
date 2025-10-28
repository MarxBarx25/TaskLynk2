import React from 'react';
import { useAuth } from '../../context/AuthContext';

export default function ClientDashboard(){
	const { user } = useAuth();
	return (
		<div>
			<h2 className="text-2xl font-bold text-blue-900">Client Dashboard</h2>
			<p className="text-gray-600">Welcome {user?.user_id}</p>
			<div className="grid md:grid-cols-3 gap-4 mt-4">
				<div className="bg-white p-4 rounded shadow">Active Jobs: 0</div>
				<div className="bg-white p-4 rounded shadow">In Progress: 0</div>
				<div className="bg-white p-4 rounded shadow">Completed: 0</div>
			</div>
		</div>
	);
}
