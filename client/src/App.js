import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import ClientDashboard from './pages/ClientDashboard';
import FreelancerDashboard from './pages/FreelancerDashboard';
import Profile from './pages/Profile';

function NavBar() {
  const user = JSON.parse(localStorage.getItem('user')||'null');
  
  return (
    <nav className="navbar">
      <div className="navbar-content">
        <Link to="/" className="navbar-brand">TaskLynk</Link>
        
        <div className="navbar-nav">
          <Link to="/" className="navbar-link">Home</Link>
          <a href="#how" className="navbar-link">How It Works</a>
          {user && <Link to="/profile" className="navbar-link">Profile</Link>}
        </div>
        
        <div className="navbar-actions">
          <NotificationsBell />
          {!user ? (
            <>
              <Link to="/login" className="btn btn-outline">Login</Link>
              <Link to="/register" className="btn btn-accent">Get Started</Link>
            </>
          ) : (
            <div style={{display: 'flex', alignItems: 'center', gap: '1rem'}}>
              <span style={{color: 'var(--gray)', fontSize: '0.875rem'}}>
                Welcome, {user.name}
              </span>
              <button 
                onClick={() => {
                  localStorage.removeItem('token');
                  localStorage.removeItem('user');
                  window.location.href = '/';
                }}
                className="btn btn-outline"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

function NotificationsBell() {
  const user = JSON.parse(localStorage.getItem('user')||'null');
  const [count, setCount] = React.useState(0);
  
  React.useEffect(() => {
    if (!user) return;
    
    const fetchNotifications = async () => {
      try {
        const res = await fetch(`/api/notifications/${user.user_id}`, { 
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } 
        });
        const data = await res.json();
        setCount(data.filter(n => !n.is_read).length || 0);
      } catch (error) {
        console.error('Failed to fetch notifications:', error);
      }
    };
    
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000); // Refresh every 30s
    
    return () => clearInterval(interval);
  }, [user]);
  
  if (!user) return null;
  
  return (
    <div style={{position: 'relative'}}>
      <Link to="#" title="Notifications" className="navbar-link">
        🔔 {count > 0 && <span className="status status-pending">{count}</span>}
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <div className="fade-in">
      <NavBar />
      
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/home" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/client/dashboard" element={<ClientDashboard />} />
          <Route path="/freelancer/dashboard" element={<FreelancerDashboard />} />
          <Route path="/profile" element={<Profile />} />
        </Routes>
      </main>
      
      <footer style={{
        background: 'var(--primary)',
        color: 'var(--white)',
        padding: '2rem 0',
        marginTop: '4rem',
        textAlign: 'center'
      }}>
        <div className="container">
          <p style={{margin: 0, opacity: 0.8}}>
            © 2024 TaskLynk. Connecting talent with opportunity.
          </p>
          <p style={{margin: '0.5rem 0 0 0', opacity: 0.6, fontSize: '0.875rem'}}>
            Contact: support@tasklynk.com
          </p>
        </div>
      </footer>
    </div>
  );
}
