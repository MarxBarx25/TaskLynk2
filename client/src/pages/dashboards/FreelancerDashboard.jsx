import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Badge from '../../components/Badge';
import Modal from '../../components/Modal';
import Input from '../../components/Input';
import Loader from '../../components/Loader';

export default function FreelancerDashboard() {
  const { profile } = useAuth();
  const [activeTab, setActiveTab] = useState('browse');
  const [jobs, setJobs] = useState([]);
  const [myBids, setMyBids] = useState([]);
  const [assignedJobs, setAssignedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState(null);

  useEffect(() => {
    if (profile) {
      fetchAllData();
    }
  }, [profile]);

  const fetchAllData = async () => {
    await Promise.all([
      fetchAvailableJobs(),
      fetchMyBids(),
      fetchAssignedJobs()
    ]);
    setLoading(false);
  };

  const fetchAvailableJobs = async () => {
    try {
      const { data, error } = await supabase
        .from('jobs')
        .select('*')
        .in('status', ['posted', 'approved'])
        .order('created_at', { ascending: false });

      if (error) throw error;
      setJobs(data || []);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const fetchMyBids = async () => {
    try {
      const { data, error } = await supabase
        .from('bids')
        .select('*, job:jobs(*)')
        .eq('freelancer_id', profile.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setMyBids(data || []);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const fetchAssignedJobs = async () => {
    try {
      const { data, error } = await supabase
        .from('jobs')
        .select('*')
        .eq('freelancer_id', profile.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setAssignedJobs(data || []);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      pending: 'warning',
      accepted: 'success',
      rejected: 'danger',
      posted: 'info',
      approved: 'info',
      assigned: 'primary',
      in_progress: 'warning',
      completed: 'success'
    };
    return <Badge variant={variants[status] || 'default'}>{status}</Badge>;
  };

  if (loading) return <Loader fullScreen />;

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Freelancer Dashboard</h1>
          <p className="text-gray-600">Welcome back, {profile?.full_name}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card padding="lg">
            <div className="text-center">
              <p className="text-gray-600 text-sm mb-1">Available Jobs</p>
              <p className="text-3xl font-bold text-blue-600">{jobs.length}</p>
            </div>
          </Card>
          <Card padding="lg">
            <div className="text-center">
              <p className="text-gray-600 text-sm mb-1">My Bids</p>
              <p className="text-3xl font-bold text-yellow-600">{myBids.length}</p>
            </div>
          </Card>
          <Card padding="lg">
            <div className="text-center">
              <p className="text-gray-600 text-sm mb-1">Assigned Jobs</p>
              <p className="text-3xl font-bold text-green-600">{assignedJobs.length}</p>
            </div>
          </Card>
        </div>

        <div className="mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex gap-4">
              {['browse', 'bids', 'assigned'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`pb-4 px-2 border-b-2 font-medium capitalize ${
                    activeTab === tab
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {tab} {tab === 'browse' && `(${jobs.length})`}
                  {tab === 'bids' && `(${myBids.length})`}
                  {tab === 'assigned' && `(${assignedJobs.length})`}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {activeTab === 'browse' && (
          <div className="space-y-4">
            {jobs.length === 0 ? (
              <Card padding="lg" className="text-center py-12">
                <p className="text-gray-600">No jobs available at the moment</p>
              </Card>
            ) : (
              jobs.map(job => (
                <Card key={job.id} hover className="cursor-pointer" onClick={() => setSelectedJob(job)}>
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">{job.title}</h3>
                      {getStatusBadge(job.status)}
                    </div>
                    <p className="text-gray-600 mb-3 line-clamp-2">{job.description}</p>
                    <div className="flex gap-4 text-sm text-gray-600">
                      <span>Budget: ${job.budget}</span>
                      <span>Deadline: {new Date(job.deadline).toLocaleDateString()}</span>
                      <span>Category: {job.category}</span>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        )}

        {activeTab === 'bids' && (
          <div className="space-y-4">
            {myBids.length === 0 ? (
              <Card padding="lg" className="text-center py-12">
                <p className="text-gray-600">You haven't submitted any bids yet</p>
              </Card>
            ) : (
              myBids.map(bid => (
                <Card key={bid.id}>
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">{bid.job?.title}</h3>
                      <p className="text-sm text-gray-600 mb-2">{bid.proposal}</p>
                      <div className="flex gap-4 text-sm text-gray-600">
                        <span>Your bid: ${bid.bid_amount}</span>
                        <span>Delivery: {bid.delivery_time} days</span>
                      </div>
                    </div>
                    {getStatusBadge(bid.status)}
                  </div>
                </Card>
              ))
            )}
          </div>
        )}

        {activeTab === 'assigned' && (
          <div className="space-y-4">
            {assignedJobs.length === 0 ? (
              <Card padding="lg" className="text-center py-12">
                <p className="text-gray-600">No assigned jobs yet</p>
              </Card>
            ) : (
              assignedJobs.map(job => (
                <Card key={job.id} hover>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">{job.title}</h3>
                      {getStatusBadge(job.status)}
                    </div>
                    <p className="text-gray-600 mb-3">{job.description}</p>
                    <div className="flex gap-4 text-sm text-gray-600">
                      <span>Budget: ${job.budget}</span>
                      <span>Deadline: {new Date(job.deadline).toLocaleDateString()}</span>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        )}
      </div>

      {selectedJob && (
        <BidModal
          job={selectedJob}
          onClose={() => {
            setSelectedJob(null);
            fetchMyBids();
          }}
          profile={profile}
        />
      )}
    </div>
  );
}

function BidModal({ job, onClose, profile }) {
  const [formData, setFormData] = useState({
    bid_amount: '',
    delivery_time: '',
    proposal: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const { error: insertError } = await supabase
        .from('bids')
        .insert({
          job_id: job.id,
          freelancer_id: profile.id,
          ...formData
        });

      if (insertError) throw insertError;
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Submit Your Bid" size="lg">
      <div className="mb-4">
        <h3 className="font-semibold text-gray-900">{job.title}</h3>
        <p className="text-sm text-gray-600 mt-1">Budget: ${job.budget}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Your Bid Amount ($)"
          type="number"
          value={formData.bid_amount}
          onChange={(e) => setFormData({ ...formData, bid_amount: e.target.value })}
          placeholder="Enter your bid"
          required
        />

        <Input
          label="Delivery Time (days)"
          type="number"
          value={formData.delivery_time}
          onChange={(e) => setFormData({ ...formData, delivery_time: e.target.value })}
          placeholder="Number of days"
          required
        />

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Proposal</label>
          <textarea
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows="4"
            value={formData.proposal}
            onChange={(e) => setFormData({ ...formData, proposal: e.target.value })}
            placeholder="Explain why you're the best fit for this project..."
            required
          />
        </div>

        {error && (
          <div className="p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>
        )}

        <div className="flex gap-3">
          <Button type="submit" loading={loading} fullWidth>
            Submit Bid
          </Button>
          <Button type="button" variant="outline" onClick={onClose} fullWidth>
            Cancel
          </Button>
        </div>
      </form>
    </Modal>
  );
}
