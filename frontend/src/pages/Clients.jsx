import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Users, Plus, Mail, Phone, Briefcase, PlusSquare, AlertCircle, CheckCircle2 } from 'lucide-react';

const Clients = () => {
  const { user } = useAuth();
  
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [form, setForm] = useState({ company_name: '', email: '', contact_number: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchClients = async () => {
    try {
      const res = await api.get('/clients');
      setClients(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, []);

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!form.company_name || !form.email) {
      setError('Company name and Email are required.');
      return;
    }

    try {
      await api.post('/clients', form);
      setSuccess('Client added successfully!');
      setForm({ company_name: '', email: '', contact_number: '' });
      setShowAddForm(false);
      fetchClients();
      setTimeout(() => setSuccess(''), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Error creating client profile.');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-4rem)]">
        <div className="w-10 h-10 border-4 border-studio-border border-t-studio-accent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-studio-text flex items-center gap-2">
            <Users className="w-8 h-8 text-studio-accent" />
            <span>Client Profiles</span>
          </h1>
          <p className="text-studio-textMuted mt-1">
            Manage corporate details, billing contacts, and project relations.
          </p>
        </div>

        {(user.role === 'Admin' || user.role === 'Project Manager') && (
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-white bg-studio-pink glow-pink-on-hover transition-all"
          >
            <PlusSquare className="w-4.5 h-4.5" />
            <span>Add Client Profile</span>
          </button>
        )}
      </div>

      {success && (
        <div className="bg-studio-success/10 border border-studio-success/30 text-studio-success px-4 py-3 rounded-lg flex items-center gap-3 text-sm">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Add Client Drawer / Panel */}
      {showAddForm && (
        <div className="bg-studio-card border border-studio-border p-6 rounded-2xl shadow-sm space-y-4">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-studio-pink">Register Corporate Profile</h3>
          {error && (
            <div className="bg-studio-danger/10 border border-studio-danger/30 text-studio-danger px-4 py-2.5 rounded-lg flex items-center gap-3 text-xs">
              <AlertCircle className="w-4.5 h-4.5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
            <div>
              <label className="block text-xs font-semibold text-studio-textMuted uppercase mb-2">Company Name</label>
              <input
                name="company_name"
                value={form.company_name}
                onChange={handleChange}
                placeholder="e.g. Paramount Pictures"
                required
                className="bg-studio-bg border border-studio-border text-studio-text w-full px-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-studio-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-studio-textMuted uppercase mb-2">Email Address</label>
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="e.g. accounting@paramount.com"
                required
                className="bg-studio-bg border border-studio-border text-studio-text w-full px-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-studio-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-studio-textMuted uppercase mb-2">Contact Number</label>
              <input
                name="contact_number"
                value={form.contact_number}
                onChange={handleChange}
                placeholder="e.g. +1-555-0155"
                className="bg-studio-bg border border-studio-border text-studio-text w-full px-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-studio-accent"
              />
            </div>
            <div className="md:col-span-3 flex justify-end gap-3 pt-2">
              <button 
                type="button" 
                onClick={() => setShowAddForm(false)} 
                className="px-4 py-2 border border-studio-border text-studio-textMuted hover:text-studio-text rounded-lg text-xs"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="px-5 py-2 bg-studio-accent hover:opacity-95 text-studio-bg font-bold rounded-lg text-xs shadow-glow"
              >
                Save Profile
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Clients grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {clients.length === 0 ? (
          <div className="col-span-full py-16 text-center text-studio-textMuted text-sm border border-studio-border rounded-2xl bg-studio-card">
            No client records found.
          </div>
        ) : (
          clients.map(c => (
            <div 
              key={c.client_id}
              className="bg-studio-card border border-studio-border p-6 rounded-2xl space-y-4 hover:border-studio-accent/40 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-studio-purple/15 flex items-center justify-center text-studio-purple">
                  <Briefcase className="w-5.5 h-5.5" />
                </div>
                <div>
                  <h3 className="font-semibold text-base text-studio-text">{c.company_name}</h3>
                  <span className="text-[10px] text-studio-textMuted uppercase tracking-wider font-bold">Client ID: #{c.client_id}</span>
                </div>
              </div>

              <div className="space-y-2 text-xs text-studio-textMuted pt-2 border-t border-studio-border/55">
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-studio-accent" />
                  <span>{c.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-studio-pink" />
                  <span>{c.contact_number || 'No contact number logged'}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Clients;
