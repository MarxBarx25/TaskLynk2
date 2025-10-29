import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Badge from '../../components/Badge';
import Modal from '../../components/Modal';
import Input from '../../components/Input';
import Loader from '../../components/Loader';

export default function ClientDashboard() {
  const { profile } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [stats, setStats] = useState({ posted: 0, active: 0, completed: 0 });
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);

  useEffect(() => {
    if (profile) {
      fetchJobs();
      fetchStats();
    }
  }, [profile]);

  const fetchJobs = async () => {
    try {
      const { data, error } = await supabase
        .from('jobs')
        .select(`
          *,
          bids(count)
        `)
        .eq('client_id', profile.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setJobs(data || []);
    } catch (error) {
      console.error('Error fetching jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const { data, error } = await supabase
        .from('jobs')
        .select('status')
        .eq('client_id', profile.id);

      if (error) throw error;

      const posted = data.filter(j => j.status === 'posted' || j.status === 'approved').length;
      const active = data.filter(j => j.status === 'in_progress' || j.status === 'assigned').length;
      const completed = data.filter(j => j.status === 'completed').length;

      setStats({ posted, active, completed });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      posted: 'default',
      approved: 'info',
      assigned: 'primary',
      in_progress: 'warning',
      review: 'warning',
      completed: 'success'
    };

    return <Badge variant={variants[status] || 'default'}>{status.replace('_', ' ')}</Badge>;
  };

  if (loading) {
    return <Loader fullScreen />;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Client Dashboard</h1>
          <p className="text-gray-600">Welcome back, {profile?.full_name}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card padding="lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm mb-1">Posted Jobs</p>
                <p className="text-3xl font-bold text-gray-900">{stats.posted}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
            </div>
          </Card>

          <Card padding="lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm mb-1">Active Jobs</p>
                <p className="text-3xl font-bold text-gray-900">{stats.active}</p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
            </div>
          </Card>

          <Card padding="lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm mb-1">Completed</p>
                <p className="text-3xl font-bold text-gray-900">{stats.completed}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </Card>
        </div>

        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Your Jobs</h2>
          <Button onClick={() => setShowCreateModal(true)}>
            Post New Job
          </Button>
        </div>

        {jobs.length === 0 ? (
          <Card padding="lg" className="text-center">
            <div className="py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No jobs yet</h3>
              <p className="text-gray-600 mb-6">Start by posting your first job</p>
              <Button onClick={() => setShowCreateModal(true)}>
                Post Your First Job
              </Button>
            </div>
          </Card>
        ) : (
          <div className="space-y-4">
            {jobs.map(job => (
              <Card key={job.id} hover className="cursor-pointer" onClick={() => setSelectedJob(job)}>
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">{job.title}</h3>
                      {getStatusBadge(job.status)}
                    </div>
                    <p className="text-gray-600 mb-3 line-clamp-2">{job.description}</p>
                    <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                      <span className="flex items-center gap-1">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        ${job.budget}
                      </span>
                      <span className="flex items-center gap-1">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        {new Date(job.deadline).toLocaleDateString()}
                      </span>
                      {job.bids?.[0]?.count > 0 && (
                        <Badge variant="primary">{job.bids[0].count} bid(s)</Badge>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <CreateJobModal
        isOpen={showCreateModal}
        onClose={() => {
          setShowCreateModal(false);
          fetchJobs();
          fetchStats();
        }}
        profile={profile}
      />

      {selectedJob && (
        <JobDetailsModal
          job={selectedJob}
          onClose={() => {
            setSelectedJob(null);
            fetchJobs();
            fetchStats();
          }}
          profile={profile}
        />
      )}
    </div>
  );
}

function CreateJobModal({ isOpen, onClose, profile }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    budget: '',
    deadline: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const orderNumber = `Order#${Date.now()}`;

      const { error: insertError } = await supabase
        .from('jobs')
        .insert({
          order_number: orderNumber,
          client_id: profile.id,
          ...formData,
          status: 'posted'
        });

      if (insertError) throw insertError;

      onClose();
      setFormData({ title: '', description: '', category: '', budget: '', deadline: '' });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Post New Job" size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Job Title"
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          placeholder="e.g., Build a responsive website"
          required
        />

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows="4"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Describe your project in detail..."
            required
          />
        </div>

        <Input
          label="Category"
          value={formData.category}
          onChange={(e) => setFormData({ ...formData, category: e.target.value })}
          placeholder="e.g., Web Development"
          required
        />

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Budget ($)"
            type="number"
            value={formData.budget}
            onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
            placeholder="1000"
            required
          />

          <Input
            label="Deadline"
            type="date"
            value={formData.deadline}
            onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
            required
          />
        </div>

        {error && (
          <div className="p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>
        )}

        <div className="flex gap-3">
          <Button type="submit" loading={loading} fullWidth>
            Post Job
          </Button>
          <Button type="button" variant="outline" onClick={onClose} fullWidth>
            Cancel
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function JobDetailsModal({ job, onClose, profile }) {
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBids();
  }, []);

  const fetchBids = async () => {
    try {
      const { data, error } = await supabase
        .from('bids')
        .select(`
          *,
          freelancer:profiles!freelancer_id(*)
        `)
        .eq('job_id', job.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setBids(data || []);
    } catch (error) {
      console.error('Error fetching bids:', error);
    } finally {
      setLoading(false);
    }
  };

  const acceptBid = async (bid) => {
    try {
      const { error: bidError } = await supabase
        .from('bids')
        .update({ status: 'accepted' })
        .eq('id', bid.id);

      if (bidError) throw bidError;

      const { error: jobError } = await supabase
        .from('jobs')
        .update({
          freelancer_id: bid.freelancer_id,
          status: 'assigned'
        })
        .eq('id', job.id);

      if (jobError) throw jobError;

      onClose();
    } catch (error) {
      console.error('Error accepting bid:', error);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title={job.title} size="lg">
      <div className="space-y-6">
        <div>
          <h3 className="font-semibold text-gray-900 mb-2">Description</h3>
          <p className="text-gray-600">{job.description}</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <span className="text-sm text-gray-600">Budget</span>
            <p className="font-semibold text-gray-900">${job.budget}</p>
          </div>
          <div>
            <span className="text-sm text-gray-600">Deadline</span>
            <p className="font-semibold text-gray-900">{new Date(job.deadline).toLocaleDateString()}</p>
          </div>
        </div>

        <div>
          <h3 className="font-semibold text-gray-900 mb-4">Bids ({bids.length})</h3>
          {loading ? (
            <Loader />
          ) : bids.length === 0 ? (
            <p className="text-gray-600 text-center py-4">No bids yet</p>
          ) : (
            <div className="space-y-3">
              {bids.map(bid => (
                <Card key={bid.id} padding="md">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">{bid.freelancer?.full_name}</p>
                      <p className="text-sm text-gray-600 mt-1">{bid.proposal}</p>
                      <div className="flex gap-4 mt-2 text-sm text-gray-600">
                        <span>Amount: ${bid.bid_amount}</span>
                        <span>Time: {bid.delivery_time} days</span>
                      </div>
                    </div>
                    {bid.status === 'pending' && job.status === 'posted' && (
                      <Button size="sm" onClick={() => acceptBid(bid)}>
                        Accept
                      </Button>
                    )}
                    {bid.status === 'accepted' && (
                      <Badge variant="success">Accepted</Badge>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
