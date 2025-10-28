import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import About from './pages/About';
import Features from './pages/Features';
import Pricing from './pages/Pricing';
import Contact from './pages/Contact';
import FAQ from './pages/FAQ';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import NotFound from './pages/NotFound';
import ClientDashboard from './pages/Dashboard/ClientDashboard';
import FreelancerDashboard from './pages/Dashboard/FreelancerDashboard';
import AdminDashboard from './pages/Dashboard/AdminDashboard';
import JobList from './pages/Dashboard/Jobs/JobList';
import JobDetails from './pages/Dashboard/Jobs/JobDetails';
import PostJob from './pages/Dashboard/Jobs/PostJob';
import { useAuth } from './context/AuthContext';

function Protected({ children, roles }){
  const { user } = useAuth();
  if(!user) return <Navigate to="/login" replace />;
  if(roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

export default function App(){
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-grow container mx-auto px-4 py-8">
        <Routes>
          <Route path="/" element={<Home/>} />
          <Route path="/about" element={<About/>} />
          <Route path="/features" element={<Features/>} />
          <Route path="/pricing" element={<Pricing/>} />
          <Route path="/contact" element={<Contact/>} />
          <Route path="/faq" element={<FAQ/>} />
          <Route path="/jobs" element={<JobList/>} />
          <Route path="/jobs/:id" element={<JobDetails/>} />
          <Route path="/post-job" element={<Protected roles={["client"]}><PostJob/></Protected>} />
          <Route path="/login" element={<Login/>} />
          <Route path="/register" element={<Register/>} />
          <Route path="/dashboard/client" element={<Protected roles={["client"]}><ClientDashboard/></Protected>} />
          <Route path="/dashboard/freelancer" element={<Protected roles={["freelancer"]}><FreelancerDashboard/></Protected>} />
          <Route path="/dashboard/admin" element={<Protected roles={["admin"]}><AdminDashboard/></Protected>} />
          <Route path="*" element={<NotFound/>} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
