import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Music, Calendar, IndianRupee, RefreshCw, Layers, Plus, Info, AlertCircle, FileText, CheckCircle2 } from 'lucide-react';

const ProjectBriefForm = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Form states
  const [clients, setClients] = useState([]);
  const [selectedClientId, setSelectedClientId] = useState('');
  const [formData, setFormData] = useState({
    project_name: '',
    project_type: 'Film',
    genre: '',
    mood_theme: '',
    reference_tracks: '',
    delivery_format: 'WAV 24-bit 48kHz Stereo',
    timeline: '',
    revision_rounds: 3,
    budget: '',
    description: '',
    notes: ''
  });

  // Client form modal/toggle state (for inline client creation)
  const [showAddClient, setShowAddClient] = useState(false);
  const [newClient, setNewClient] = useState({ company_name: '', email: '', contact_number: '' });
  const [clientError, setClientError] = useState('');
  const [clientSuccess, setClientSuccess] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchClients = async () => {
      try {
        const res = await api.get('/clients');
        setClients(res.data);
        
        // If client logs in, auto-match client_id
        if (user.role === 'Client') {
          const matched = res.data.find(c => c.email.toLowerCase() === user.email.toLowerCase());
          if (matched) {
            setSelectedClientId(matched.client_id);
          }
        }
      } catch (err) {
        console.error('Error fetching clients:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchClients();
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleClientChange = (e) => {
    setNewClient(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  // Inline client addition
  const handleAddClientSubmit = async (e) => {
    e.preventDefault();
    setClientError('');
    setClientSuccess('');
    if (!newClient.company_name || !newClient.email) {
      setClientError('Company name and Email are required.');
      return;
    }

    try {
      const res = await api.post('/clients', newClient);
      setClients(prev => [...prev, {
        client_id: res.data.client_id,
        company_name: newClient.company_name,
        email: newClient.email,
        contact_number: newClient.contact_number
      }]);
      setSelectedClientId(res.data.client_id);
      setClientSuccess('Client profile added successfully!');
      setNewClient({ company_name: '', email: '', contact_number: '' });
      setTimeout(() => {
        setShowAddClient(false);
        setClientSuccess('');
      }, 1500);
    } catch (err) {
      setClientError(err.response?.data?.message || 'Failed to create client.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!selectedClientId) {
      setError('Please select a client company.');
      return;
    }
    if (!formData.project_name) {
      setError('Project name is required.');
      return;
    }

    setSubmitting(true);
    
    try {
      const payload = {
        ...formData,
        client_id: parseInt(selectedClientId),
        budget: formData.budget ? parseFloat(formData.budget) : 0,
        revision_rounds: parseInt(formData.revision_rounds)
      };

      const res = await api.post('/projects', payload);
      navigate(`/projects/${res.data.project_id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Error creating project brief.');
    } finally {
      setSubmitting(false);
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
    <div className="p-6 max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-studio-text flex items-center gap-2">
          <Music className="w-8 h-8 text-studio-accent animate-pulse" />
          <span>New Music Project Brief Entry</span>
        </h1>
        <p className="text-studio-textMuted mt-1">
          Define composition guidelines, style benchmarks, timeline requirements, and budget details.
        </p>
      </div>

      {error && (
        <div className="bg-studio-danger/10 border border-studio-danger/30 text-studio-danger px-4 py-3 rounded-lg flex items-center gap-3 text-sm">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="bg-studio-card border border-studio-border p-6 sm:p-8 rounded-2xl shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Client Selection Row */}
          <div className="border-b border-studio-border/50 pb-6 space-y-4">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-studio-accent">Client Connection</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-studio-textMuted uppercase mb-2">
                  Client Company / Account
                </label>
                {user.role === 'Client' ? (
                  <div className="bg-studio-bg border border-studio-border/60 text-studio-text px-3 py-2.5 rounded-lg text-sm font-medium">
                    {clients.find(c => c.client_id === parseInt(selectedClientId))?.company_name || 'Connecting Your Account...'}
                  </div>
                ) : (
                  <select
                    value={selectedClientId}
                    onChange={(e) => setSelectedClientId(e.target.value)}
                    required
                    className="bg-studio-bg border border-studio-border text-studio-text block w-full px-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-studio-accent transition-all"
                  >
                    <option value="">-- Choose Client Company --</option>
                    {clients.map(c => (
                      <option key={c.client_id} value={c.client_id}>{c.company_name} ({c.email})</option>
                    ))}
                  </select>
                )}
              </div>

              {/* Inline client registration for managers */}
              {user.role !== 'Client' && (
                <div>
                  <button
                    type="button"
                    onClick={() => setShowAddClient(!showAddClient)}
                    className="w-full flex items-center justify-center gap-1.5 px-3 py-2.5 bg-studio-cardHover hover:bg-studio-border border border-studio-border text-studio-text rounded-lg text-sm font-semibold transition-all"
                  >
                    <Plus className="w-4.5 h-4.5 text-studio-pink" />
                    <span>Quick Add Client</span>
                  </button>
                </div>
              )}
            </div>

            {/* Quick add client drawer panel */}
            {showAddClient && (
              <div className="bg-studio-bg/60 border border-studio-border/70 p-5 rounded-xl space-y-4 mt-4 transition-all">
                <h4 className="text-xs font-bold uppercase tracking-wider text-studio-pink">Register Client Company</h4>
                
                {clientError && <p className="text-xs text-studio-danger font-medium">{clientError}</p>}
                {clientSuccess && <p className="text-xs text-studio-success font-medium flex items-center gap-1"><CheckCircle2 className="w-4 h-4" />{clientSuccess}</p>}
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <input
                      name="company_name"
                      placeholder="Company Name (e.g. Sony Pictures)"
                      value={newClient.company_name}
                      onChange={handleClientChange}
                      className="bg-studio-card border border-studio-border text-studio-text w-full px-3 py-2 rounded-lg text-xs focus:outline-none"
                    />
                  </div>
                  <div>
                    <input
                      name="email"
                      type="email"
                      placeholder="Billing/Contact Email"
                      value={newClient.email}
                      onChange={handleClientChange}
                      className="bg-studio-card border border-studio-border text-studio-text w-full px-3 py-2 rounded-lg text-xs focus:outline-none"
                    />
                  </div>
                  <div>
                    <input
                      name="contact_number"
                      placeholder="Contact Number (Optional)"
                      value={newClient.contact_number}
                      onChange={handleClientChange}
                      className="bg-studio-card border border-studio-border text-studio-text w-full px-3 py-2 rounded-lg text-xs focus:outline-none"
                    />
                  </div>
                </div>
                <div className="flex gap-3 justify-end">
                  <button 
                    type="button" 
                    onClick={() => setShowAddClient(false)}
                    className="px-3 py-1.5 text-xs text-studio-textMuted hover:text-studio-text"
                  >
                    Cancel
                  </button>
                  <button 
                    type="button" 
                    onClick={handleAddClientSubmit}
                    className="px-4 py-1.5 text-xs font-semibold text-white bg-studio-pink hover:bg-studio-pink/90 rounded-lg"
                  >
                    Save Client
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Project Details section */}
          <div className="space-y-6">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-studio-pink">Project Definition & Creative Brief</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-semibold text-studio-textMuted uppercase mb-2">Project Name</label>
                <input
                  name="project_name"
                  type="text"
                  required
                  value={formData.project_name}
                  onChange={handleChange}
                  placeholder="e.g. Iron Man 4 - Intro Scene Soundtrack"
                  className="bg-studio-bg border border-studio-border text-studio-text block w-full px-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-studio-accent transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-studio-textMuted uppercase mb-2">Project Type</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-studio-textMuted">
                    <Layers className="w-4 h-4" />
                  </span>
                  <select
                    name="project_type"
                    value={formData.project_type}
                    onChange={handleChange}
                    className="bg-studio-bg border border-studio-border text-studio-text block w-full pl-10 pr-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-studio-accent transition-all"
                  >
                    <option value="Film">Film Score / Soundtrack</option>
                    <option value="Brand">Brand Anthem / Commercial</option>
                    <option value="Event">Event Theme / Soundscapes</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-semibold text-studio-textMuted uppercase mb-2">Music Genre</label>
                <input
                  name="genre"
                  value={formData.genre}
                  onChange={handleChange}
                  placeholder="e.g. Epic Orchestral Synth Hybrid"
                  className="bg-studio-bg border border-studio-border text-studio-text block w-full px-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-studio-accent transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-studio-textMuted uppercase mb-2">Mood / Theme</label>
                <input
                  name="mood_theme"
                  value={formData.mood_theme}
                  onChange={handleChange}
                  placeholder="e.g. Suspenseful, Heroic, Uplifting, Dark"
                  className="bg-studio-bg border border-studio-border text-studio-text block w-full px-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-studio-accent transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-semibold text-studio-textMuted uppercase mb-2">Reference Tracks</label>
                <input
                  name="reference_tracks"
                  value={formData.reference_tracks}
                  onChange={handleChange}
                  placeholder="e.g. Hans Zimmer - Gladiator Hook; Daft Punk - Tron"
                  className="bg-studio-bg border border-studio-border text-studio-text block w-full px-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-studio-accent transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-studio-textMuted uppercase mb-2">Delivery Formats</label>
                <input
                  name="delivery_format"
                  value={formData.delivery_format}
                  onChange={handleChange}
                  placeholder="e.g. WAV 24-bit 48kHz, Dolby Atmos stem file sets"
                  className="bg-studio-bg border border-studio-border text-studio-text block w-full px-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-studio-accent transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-xs font-semibold text-studio-textMuted uppercase mb-2">Delivery Deadline</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-studio-textMuted">
                    <Calendar className="w-4 h-4" />
                  </span>
                  <input
                    name="timeline"
                    type="date"
                    required
                    value={formData.timeline}
                    onChange={handleChange}
                    className="bg-studio-bg border border-studio-border text-studio-text block w-full pl-10 pr-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-studio-accent transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-studio-textMuted uppercase mb-2">Revision Rounds Allowed</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-studio-textMuted">
                    <RefreshCw className="w-4 h-4" />
                  </span>
                  <input
                    name="revision_rounds"
                    type="number"
                    min="1"
                    max="10"
                    value={formData.revision_rounds}
                    onChange={handleChange}
                    className="bg-studio-bg border border-studio-border text-studio-text block w-full pl-10 pr-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-studio-accent transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-studio-textMuted uppercase mb-2">Project Budget (₹ INR)</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-studio-textMuted">
                    <IndianRupee className="w-4 h-4" />
                  </span>
                  <input
                    name="budget"
                    type="number"
                    min="0"
                    value={formData.budget}
                    onChange={handleChange}
                    placeholder="e.g. 150000"
                    className="bg-studio-bg border border-studio-border text-studio-text block w-full pl-10 pr-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-studio-accent transition-all"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-studio-textMuted uppercase mb-2">Project Description</label>
              <textarea
                name="description"
                rows="4"
                value={formData.description}
                onChange={handleChange}
                placeholder="Detail the creative context, instrumentation wishes, reference links, track pacing requirements, and structural elements of the track..."
                className="bg-studio-bg border border-studio-border text-studio-text block w-full px-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-studio-accent transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-studio-textMuted uppercase mb-2">Additional Composer Notes</label>
              <textarea
                name="notes"
                rows="2"
                value={formData.notes}
                onChange={handleChange}
                placeholder="Include payment stages, specific recording constraints, sample rate targets, or direct instructions..."
                className="bg-studio-bg border border-studio-border text-studio-text block w-full px-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-studio-accent transition-all"
              />
            </div>
          </div>

          {/* Submits */}
          <div className="border-t border-studio-border/50 pt-6 flex justify-end gap-4">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-5 py-2.5 border border-studio-border text-studio-textMuted hover:text-studio-text hover:bg-studio-cardHover rounded-lg text-sm font-semibold transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-lg text-sm font-bold text-white bg-gradient-to-r from-studio-purple to-studio-pink shadow-glow-pink hover:opacity-95 transition-all"
            >
              {submitting ? 'Generating Brief...' : 'Publish Studio Brief'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProjectBriefForm;
