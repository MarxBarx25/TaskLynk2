import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar(){
  const { user, logout } = useAuth();
  return (
    <header className="bg-white shadow-sm">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-800 to-orange-400 rounded-full flex items-center justify-center text-white font-bold">TL</div>
          <span className="text-lg font-semibold text-blue-900">TaskLynk</span>
        </Link>
        <nav className="hidden md:flex gap-6 items-center text-sm text-gray-700" aria-label="Main navigation">
          <Link to="/features" className="hover:text-blue-900">Features</Link>
          <Link to="/pricing" className="hover:text-blue-900">Pricing</Link>
          <Link to="/faq" className="hover:text-blue-900">Help</Link>
          <Link to="/contact" className="hover:text-blue-900">Contact</Link>
          <Link to="/jobs" className="hover:text-blue-900">Jobs</Link>
          <Link to="/post-job" className="ml-4 px-4 py-2 rounded-md bg-blue-900 text-white hover:opacity-90" aria-label="Post a job">Post Job</Link>
        </nav>
        <div className="flex items-center gap-3">
          {!user && (
            <>
              <Link to="/login" className="text-sm text-gray-700 hover:text-blue-900">Login</Link>
              <Link to="/register" className="text-sm px-3 py-2 bg-orange-400 rounded-md text-white hover:opacity-90">Sign Up</Link>
            </>
          )}
          {user && (
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-700">{user.user_id}</span>
              <button onClick={() => logout()} className="text-sm px-3 py-2 bg-red-600 rounded-md text-white">Logout</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
