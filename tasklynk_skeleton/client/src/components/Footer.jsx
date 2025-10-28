import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer(){
  return (
    <footer className="bg-white border-t mt-12">
      <div className="container mx-auto px-4 py-8 grid md:grid-cols-3 gap-6">
        <div>
          <h4 className="text-blue-900 font-bold">TaskLynk</h4>
          <p className="text-sm text-gray-600 mt-2">Smart Freelance Management Made Simple.</p>
        </div>
        <div>
          <h5 className="font-semibold">Product</h5>
          <ul className="mt-2 text-sm text-gray-600">
            <li><Link to="/features">Features</Link></li>
            <li><Link to="/pricing">Pricing</Link></li>
          </ul>
        </div>
        <div>
          <h5 className="font-semibold">Support</h5>
          <ul className="mt-2 text-sm text-gray-600">
            <li><Link to="/faq">FAQ</Link></li>
            <li><Link to="/contact">Contact</Link></li>
          </ul>
        </div>
      </div>
      <div className="bg-gray-50 border-t">
        <div className="container mx-auto px-4 py-4 text-sm text-gray-500">© {new Date().getFullYear()} TaskLynk — All rights reserved.</div>
      </div>
    </footer>
  );
}
