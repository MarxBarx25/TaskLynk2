import React, { useState } from 'react';

export default function Contact(){
	const [msg,setMsg] = useState('');
	function submit(e){ e.preventDefault(); setMsg('Thanks — we will be in touch.'); }
	return (
		<div className="bg-white p-6 rounded shadow max-w-xl">
			<h2 className="text-2xl font-bold text-blue-900">Contact Us</h2>
			<p className="text-gray-600 mt-2">Questions? Reach out and our support team will respond.</p>
			<form onSubmit={submit} className="mt-4 space-y-3">
				<input placeholder="Your email" className="w-full p-3 border rounded" />
				<textarea placeholder="Message" className="w-full p-3 border rounded" />
				<button className="px-4 py-2 bg-blue-900 text-white rounded">Send</button>
			</form>
			{msg && <div className="mt-3 text-sm text-green-600">{msg}</div>}
		</div>
	);
}
