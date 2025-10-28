import React from 'react';
import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="slide-up">
      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <h1>TaskLynk</h1>
            <p>
              Connect with skilled freelancers or find exciting projects. 
              Our lightweight platform makes hiring and working seamless, fast, and efficient.
            </p>
            <div className="hero-actions">
              <Link to="/login" className="btn btn-outline">
                Sign In
              </Link>
              <Link to="/register" className="btn btn-accent">
                Get Started Free
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how" className="section">
        <div className="container">
          <div style={{textAlign: 'center', marginBottom: '3rem'}}>
            <h2>How TaskLynk Works</h2>
            <p style={{fontSize: '1.125rem', maxWidth: '600px', margin: '0 auto'}}>
              Simple steps to connect clients with talented freelancers
            </p>
          </div>
          
          <div className="grid grid-4">
            <FeatureCard 
              icon="📝"
              title="Post a Job"
              description="Clients create detailed job postings with budget, timeline, and requirements."
            />
            <FeatureCard 
              icon="💰"
              title="Receive Bids"
              description="Freelancers submit competitive proposals with their rates and approach."
            />
            <FeatureCard 
              icon="✅"
              title="Choose & Collaborate"
              description="Select the best freelancer and work together through our platform."
            />
            <FeatureCard 
              icon="🎯"
              title="Deliver & Pay"
              description="Complete the project, upload deliverables, and process secure payments."
            />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="section" style={{background: 'var(--white)'}}>
        <div className="container">
          <div className="grid grid-2">
            <div>
              <h3>For Clients</h3>
              <ul style={{listStyle: 'none', padding: 0}}>
                <li style={{marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem'}}>
                  <span style={{color: 'var(--success)', fontSize: '1.25rem'}}>✓</span>
                  Post unlimited jobs
                </li>
                <li style={{marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem'}}>
                  <span style={{color: 'var(--success)', fontSize: '1.25rem'}}>✓</span>
                  Review freelancer profiles and portfolios
                </li>
                <li style={{marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem'}}>
                  <span style={{color: 'var(--success)', fontSize: '1.25rem'}}>✓</span>
                  Secure payment processing
                </li>
                <li style={{marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem'}}>
                  <span style={{color: 'var(--success)', fontSize: '1.25rem'}}>✓</span>
                  Track project progress
                </li>
              </ul>
            </div>
            
            <div>
              <h3>For Freelancers</h3>
              <ul style={{listStyle: 'none', padding: 0}}>
                <li style={{marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem'}}>
                  <span style={{color: 'var(--success)', fontSize: '1.25rem'}}>✓</span>
                  Browse available projects
                </li>
                <li style={{marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem'}}>
                  <span style={{color: 'var(--success)', fontSize: '1.25rem'}}>✓</span>
                  Submit competitive bids
                </li>
                <li style={{marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem'}}>
                  <span style={{color: 'var(--success)', fontSize: '1.25rem'}}>✓</span>
                  Upload project deliverables
                </li>
                <li style={{marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem'}}>
                  <span style={{color: 'var(--success)', fontSize: '1.25rem'}}>✓</span>
                  Get paid securely
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section">
        <div className="container">
          <div className="card" style={{textAlign: 'center', maxWidth: '600px', margin: '0 auto'}}>
            <h3>Ready to Get Started?</h3>
            <p style={{marginBottom: '2rem'}}>
              Join thousands of clients and freelancers who trust TaskLynk for their projects.
            </p>
            <div style={{display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap'}}>
              <Link to="/register" className="btn btn-accent">
                Create Account
              </Link>
              <Link to="/login" className="btn btn-outline">
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function FeatureCard({ icon, title, description }) {
  return (
    <div className="card slide-up" style={{textAlign: 'center'}}>
      <div style={{fontSize: '3rem', marginBottom: '1rem'}}>{icon}</div>
      <h4 style={{marginBottom: '1rem'}}>{title}</h4>
      <p style={{margin: 0, fontSize: '0.875rem'}}>{description}</p>
    </div>
  );
}


