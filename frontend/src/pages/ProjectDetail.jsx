const WORKFLOW_STATUSES = [
  'New', 'Brief Received', 'In Progress', 'Composition', 
  'Recording', 'Mixing', 'Mastering', 'Client Review', 
  'Revision Requested', 'Approved', 'Delivered'
];

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  ArrowLeft, 
  Calendar, 
  IndianRupee, 
  RefreshCw, 
  Layers, 
  FileText, 
  MessageSquare, 
  CheckSquare, 
  Upload, 
  Activity,
  Plus,
  Trash2,
  CheckCircle,
  Clock,
  ChevronRight
} from 'lucide-react';

const ProjectDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  // Primary data states
  const [project, setProject] = useState(null);
  const [requirements, setRequirements] = useState([]);
  const [revisions, setRevisions] = useState([]);
  const [files, setFiles] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);

  // Active Tab state
  const [activeTab, setActiveTab] = useState('requirements');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form states
  const [reqForm, setReqForm] = useState({ title: '', description: '', priority: 'Medium', assigned_to: '', due_date: '' });
  const [composers, setComposers] = useState([]);
  const [showAddReq, setShowAddReq] = useState(false);
  const [revisionComments, setRevisionComments] = useState('');
  const [mockFileName, setMockFileName] = useState('');

  // Editing requirement state
  const [editingReqId, setEditingReqId] = useState(null);
  const [editProgress, setEditProgress] = useState(0);
  const [editStatus, setEditStatus] = useState('Pending');

  const fetchProjectDetails = async () => {
    try {
      const res = await api.get(`/projects/${id}`);
      setProject(res.data.project);
      setRequirements(res.data.requirements);
      setRevisions(res.data.revisions);
      setFiles(res.data.files);
      setAuditLogs(res.data.auditLogs);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Error loading project details.');
    } finally {
      setLoading(false);
    }
  };

  const fetchComposers = async () => {
    try {
      // For demo, we can search or list users (using auth / database)
      // Since there's no list-users API requested, we mock/pull or query from server. 
      // We can just assume Devon is ID 3, PM is 2, Admin is 1. We hardcode a couple for selection.
      setComposers([
        { id: 3, name: 'Devon Shore (Composer)' },
        { id: 2, name: 'Sarah Croft (Manager)' },
        { id: 1, name: 'Aman Bhuker (Admin)' }
      ]);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchProjectDetails();
    fetchComposers();
  }, [id]);

  const handleStatusChange = async (status) => {
    try {
      await api.patch(`/projects/${id}/status`, { status });
      fetchProjectDetails();
    } catch (err) {
      alert(err.response?.data?.message || 'Unauthorized status change.');
    }
  };

  // Requirements operations
  const handleAddRequirement = async (e) => {
    e.preventDefault();
    if (!reqForm.title) return;
    try {
      const payload = {
        ...reqForm,
        assigned_to: reqForm.assigned_to ? parseInt(reqForm.assigned_to) : null
      };
      await api.post(`/projects/${id}/requirements`, payload);
      setReqForm({ title: '', description: '', priority: 'Medium', assigned_to: '', due_date: '' });
      setShowAddReq(false);
      fetchProjectDetails();
    } catch (err) {
      alert(err.response?.data?.message || 'Error adding requirement');
    }
  };

  const handleUpdateProgressSubmit = async (reqId) => {
    try {
      await api.put(`/projects/${id}/requirements/${reqId}`, {
        status: editStatus,
        completion_percentage: parseInt(editProgress)
      });
      setEditingReqId(null);
      fetchProjectDetails();
    } catch (err) {
      alert(err.response?.data?.message || 'Error updating task progress.');
    }
  };

  const handleDeleteRequirement = async (reqId) => {
    if (!window.confirm('Delete this requirement item?')) return;
    try {
      await api.delete(`/projects/${id}/requirements/${reqId}`);
      fetchProjectDetails();
    } catch (err) {
      alert(err.response?.data?.message || 'Error deleting requirement.');
    }
  };

  // Revision operations
  const handleAddRevisionSubmit = async (e) => {
    e.preventDefault();
    if (!revisionComments.trim()) return;
    try {
      await api.post(`/projects/${id}/revisions`, { comments: revisionComments });
      setRevisionComments('');
      fetchProjectDetails();
    } catch (err) {
      alert(err.response?.data?.message || 'Error logging comments.');
    }
  };

  // Mock upload operations
  const handleMockUpload = async (e) => {
    e.preventDefault();
    if (!mockFileName.trim()) return;
    try {
      await api.post(`/projects/${id}/files`, { file_name: mockFileName.trim() });
      setMockFileName('');
      fetchProjectDetails();
    } catch (err) {
      alert(err.response?.data?.message || 'Error uploading file reference.');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-4rem)]">
        <div className="w-10 h-10 border-4 border-studio-border border-t-studio-accent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="p-6 text-center text-studio-danger space-y-4">
        <p className="font-bold text-lg">{error || 'Project not found.'}</p>
        <button onClick={() => navigate('/projects')} className="px-4 py-2 bg-studio-border rounded-lg text-studio-text text-sm">
          Back to Projects
        </button>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8 max-w-[1600px] mx-auto">
      {/* Header Back & Action Row */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <button 
          onClick={() => navigate('/projects')}
          className="flex items-center gap-2 text-sm text-studio-textMuted hover:text-studio-text transition-colors bg-transparent border-0 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Projects list</span>
        </button>

        {/* Action badges */}
        <div className="flex items-center gap-3">
          <span className="px-3 py-1 bg-studio-border text-studio-text rounded-full text-xs font-semibold uppercase">
            ID: {project.project_id}
          </span>
          <span className="px-3 py-1 bg-studio-purple/20 text-studio-accent border border-studio-accent/30 rounded-full text-xs font-semibold uppercase">
            {project.project_type}
          </span>
        </div>
      </div>

      {/* Title block */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-studio-text">{project.project_name}</h1>
        <p className="text-studio-textMuted mt-1">
          Client Company: <span className="text-studio-accent font-semibold">{project.company_name}</span> ({project.client_email})
        </p>
      </div>

      {/* Production Stepper */}
      <div className="bg-studio-card border border-studio-border p-6 rounded-2xl">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-studio-accent">Production Stage Pipeline</h3>
          
          {/* Status changer dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-studio-textMuted font-medium">Console State:</span>
            <select
              value={project.status}
              onChange={(e) => handleStatusChange(e.target.value)}
              className="bg-studio-bg border border-studio-border text-studio-text px-3 py-1.5 rounded-lg text-xs font-semibold focus:outline-none focus:border-studio-accent"
            >
              {WORKFLOW_STATUSES.map(status => (
                <option 
                  key={status} 
                  value={status}
                  disabled={
                    user.role === 'Client' && 
                    status !== 'Revision Requested' && 
                    status !== 'Approved'
                  }
                >
                  {status}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Stepper Chain */}
        <div className="overflow-x-auto pb-4">
          <div className="flex items-center min-w-[1000px]">
            {WORKFLOW_STATUSES.map((status, idx) => {
              const currentIdx = WORKFLOW_STATUSES.indexOf(project.status);
              const isActive = status === project.status;
              const isPassed = WORKFLOW_STATUSES.indexOf(status) < currentIdx;
              
              return (
                <React.Fragment key={status}>
                  <div className="flex flex-col items-center flex-1 relative text-center">
                    {/* circle marker */}
                    <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-all ${
                      isActive 
                        ? 'bg-studio-accent text-studio-bg border-studio-accent shadow-glow scale-115' 
                        : isPassed 
                          ? 'bg-studio-purple text-white border-studio-purple'
                          : 'bg-studio-bg text-studio-textMuted border-studio-border'
                    }`}>
                      {isPassed ? '✓' : idx + 1}
                    </div>
                    <span className={`text-[10px] mt-2 font-bold uppercase tracking-wider ${
                      isActive ? 'text-studio-accent font-extrabold' : 'text-studio-textMuted'
                    }`}>
                      {status}
                    </span>
                  </div>
                  {idx < WORKFLOW_STATUSES.length - 1 && (
                    <div className={`h-[2px] w-8 flex-shrink-0 transition-all ${
                      isPassed ? 'bg-studio-purple' : 'bg-studio-border'
                    }`} />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>

      {/* Grid: 2 columns layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Brief specifications (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-studio-card border border-studio-border p-6 rounded-2xl space-y-6">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-studio-pink border-b border-studio-border pb-3">Creative Specifications</h3>
            
            <div className="space-y-4">
              <div>
                <p className="text-[10px] font-bold text-studio-textMuted uppercase tracking-wider">Genre / Style</p>
                <p className="text-sm text-studio-text font-semibold mt-0.5">{project.genre || 'Not specified'}</p>
              </div>

              <div>
                <p className="text-[10px] font-bold text-studio-textMuted uppercase tracking-wider">Mood & Cinematic Vibe</p>
                <p className="text-sm text-studio-text font-semibold mt-0.5">{project.mood_theme || 'Not specified'}</p>
              </div>

              <div>
                <p className="text-[10px] font-bold text-studio-textMuted uppercase tracking-wider">Audio Benchmarks / Reference Tracks</p>
                <p className="text-sm text-studio-accent font-semibold mt-0.5 leading-relaxed">{project.reference_tracks || 'None'}</p>
              </div>

              <div>
                <p className="text-[10px] font-bold text-studio-textMuted uppercase tracking-wider">Delivery File Formats</p>
                <p className="text-sm text-studio-text font-semibold mt-0.5">{project.delivery_format || 'Not specified'}</p>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2 border-t border-studio-border/50">
                <div>
                  <p className="text-[10px] font-bold text-studio-textMuted uppercase tracking-wider flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Target Timeline</span>
                  </p>
                  <p className="text-sm text-studio-text font-semibold mt-0.5">{project.timeline || 'TBD'}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-studio-textMuted uppercase tracking-wider flex items-center gap-1">
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Rounds Allowed</span>
                  </p>
                  <p className="text-sm text-studio-text font-semibold mt-0.5">{project.revision_rounds} Rounds</p>
                </div>
              </div>

              <div className="pt-4 border-t border-studio-border/50">
                <p className="text-[10px] font-bold text-studio-textMuted uppercase tracking-wider flex items-center gap-1">
                  <IndianRupee className="w-3.5 h-3.5" />
                  <span>Production Budget</span>
                </p>
                <p className="text-xl font-bold text-studio-success mt-0.5">₹{parseFloat(project.budget || 0).toLocaleString()}</p>
              </div>
            </div>
          </div>

          {/* Description Card */}
          <div className="bg-studio-card border border-studio-border p-6 rounded-2xl space-y-4">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-studio-pink border-b border-studio-border pb-3">Brief Details</h3>
            <p className="text-xs text-studio-text leading-relaxed whitespace-pre-wrap">{project.description || 'No description logged.'}</p>
            {project.notes && (
              <div className="bg-studio-bg/50 border border-studio-border p-3 rounded-lg mt-3">
                <p className="text-[10px] text-studio-gold font-bold uppercase tracking-wider flex items-center gap-1"><Info className="w-3.5 h-3.5" /> Notes</p>
                <p className="text-xs text-studio-textMuted mt-1 leading-normal italic">{project.notes}</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Side Tabs: Requirements, Comments, Files, Logs (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Tabs Navigation */}
          <div className="bg-studio-card border border-studio-border p-2 rounded-xl flex gap-1">
            <button
              onClick={() => setActiveTab('requirements')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                activeTab === 'requirements' 
                  ? 'bg-studio-border text-studio-accent' 
                  : 'text-studio-textMuted hover:text-studio-text hover:bg-studio-cardHover'
              }`}
            >
              <CheckSquare className="w-4 h-4" />
              <span>Requirements Tracker</span>
            </button>
            <button
              onClick={() => setActiveTab('revisions')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                activeTab === 'revisions' 
                  ? 'bg-studio-border text-studio-accent' 
                  : 'text-studio-textMuted hover:text-studio-text hover:bg-studio-cardHover'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              <span>Revision Logs ({revisions.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('files')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                activeTab === 'files' 
                  ? 'bg-studio-border text-studio-accent' 
                  : 'text-studio-textMuted hover:text-studio-text hover:bg-studio-cardHover'
              }`}
            >
              <Upload className="w-4 h-4" />
              <span>Studio Assets ({files.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('logs')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                activeTab === 'logs' 
                  ? 'bg-studio-border text-studio-accent' 
                  : 'text-studio-textMuted hover:text-studio-text hover:bg-studio-cardHover'
              }`}
            >
              <Activity className="w-4 h-4" />
              <span>Audit Trail</span>
            </button>
          </div>

          {/* Active Tab Panel */}
          <div className="bg-studio-card border border-studio-border p-6 rounded-2xl min-h-[400px]">
            
            {/* 1. Requirements Tab */}
            {activeTab === 'requirements' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-base font-semibold text-studio-text">Client Requirement Checklist</h3>
                  
                  {/* Plus button to add requirement */}
                  {(user.role === 'Admin' || user.role === 'Project Manager') && (
                    <button
                      onClick={() => setShowAddReq(!showAddReq)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-studio-pink hover:opacity-90 rounded-lg text-xs font-bold text-white shadow-glow-pink"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Requirement</span>
                    </button>
                  )}
                </div>

                {/* Inline requirement form */}
                {showAddReq && (
                  <form onSubmit={handleAddRequirement} className="bg-studio-bg border border-studio-border p-4 rounded-xl space-y-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-studio-accent">New Requirement Details</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <input
                          placeholder="Requirement Title (e.g. Bass Synthesizer Hook)"
                          value={reqForm.title}
                          onChange={(e) => setReqForm(prev => ({ ...prev, title: e.target.value }))}
                          required
                          className="bg-studio-card border border-studio-border text-studio-text w-full px-3 py-2 rounded-lg text-xs focus:outline-none focus:border-studio-accent"
                        />
                      </div>
                      <div>
                        <select
                          value={reqForm.priority}
                          onChange={(e) => setReqForm(prev => ({ ...prev, priority: e.target.value }))}
                          className="bg-studio-card border border-studio-border text-studio-text w-full px-3 py-2 rounded-lg text-xs focus:outline-none"
                        >
                          <option value="Low">Low Priority</option>
                          <option value="Medium">Medium Priority</option>
                          <option value="High">High Priority</option>
                          <option value="Critical">Critical Priority</option>
                        </select>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <select
                          value={reqForm.assigned_to}
                          onChange={(e) => setReqForm(prev => ({ ...prev, assigned_to: e.target.value }))}
                          className="bg-studio-card border border-studio-border text-studio-text w-full px-3 py-2 rounded-lg text-xs focus:outline-none"
                        >
                          <option value="">Assign To...</option>
                          {composers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                      </div>
                      <div>
                        <input
                          type="date"
                          value={reqForm.due_date}
                          onChange={(e) => setReqForm(prev => ({ ...prev, due_date: e.target.value }))}
                          className="bg-studio-card border border-studio-border text-studio-text w-full px-3 py-2 rounded-lg text-xs focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <textarea
                        placeholder="Description (creative instructions, reference parameters)..."
                        value={reqForm.description}
                        rows="2"
                        onChange={(e) => setReqForm(prev => ({ ...prev, description: e.target.value }))}
                        className="bg-studio-card border border-studio-border text-studio-text w-full px-3 py-2 rounded-lg text-xs focus:outline-none focus:border-studio-accent"
                      />
                    </div>
                    <div className="flex gap-3 justify-end">
                      <button type="button" onClick={() => setShowAddReq(false)} className="text-xs text-studio-textMuted hover:text-studio-text">Cancel</button>
                      <button type="submit" className="px-4 py-1.5 text-xs font-semibold text-white bg-studio-accent rounded-lg shadow-glow hover:opacity-90">Save Requirement</button>
                    </div>
                  </form>
                )}

                {/* Requirements Table */}
                <div className="space-y-4">
                  {requirements.length === 0 ? (
                    <div className="py-12 text-center text-studio-textMuted text-xs">
                      No client requirements logged yet.
                    </div>
                  ) : (
                    requirements.map(req => {
                      const priorityColor = 
                        req.priority === 'Critical' ? 'bg-studio-danger/20 text-studio-danger border-studio-danger/30' :
                        req.priority === 'High' ? 'bg-studio-pink/20 text-studio-pink border-studio-pink/30' :
                        req.priority === 'Medium' ? 'bg-studio-gold/20 text-studio-gold border-studio-gold/30' :
                        'bg-studio-border/80 text-studio-text';

                      const isEditing = editingReqId === req.requirement_id;

                      return (
                        <div 
                          key={req.requirement_id} 
                          className="bg-studio-bg/60 border border-studio-border p-4 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4"
                        >
                          <div className="space-y-2 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className={`px-2 py-0.5 rounded border text-[9px] uppercase font-extrabold tracking-wider ${priorityColor}`}>
                                {req.priority}
                              </span>
                              <h4 className="font-semibold text-sm text-studio-text">{req.title}</h4>
                            </div>
                            <p className="text-xs text-studio-textMuted leading-relaxed">{req.description || 'No description provided.'}</p>
                            
                            <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-studio-textMuted font-medium pt-1">
                              <span>Assignee: <strong className="text-studio-accent">{req.assigned_name || 'Unassigned'}</strong></span>
                              {req.due_date && <span>Due Date: <strong>{req.due_date}</strong></span>}
                            </div>
                          </div>

                          {/* Progress Controls */}
                          <div className="flex items-center gap-4 flex-shrink-0">
                            {isEditing ? (
                              <div className="space-y-2 w-48">
                                <div className="flex justify-between text-[10px] font-bold text-studio-text uppercase">
                                  <span>{editStatus}</span>
                                  <span>{editProgress}%</span>
                                </div>
                                <input
                                  type="range"
                                  min="0"
                                  max="100"
                                  step="5"
                                  value={editProgress}
                                  onChange={(e) => {
                                    const val = parseInt(e.target.value);
                                    setEditProgress(val);
                                    setEditStatus(val === 100 ? 'Completed' : val > 0 ? 'In Progress' : 'Pending');
                                  }}
                                  className="w-full accent-studio-accent h-1 bg-studio-border rounded-lg appearance-none cursor-pointer"
                                />
                                <div className="flex gap-2 justify-end">
                                  <button onClick={() => setEditingReqId(null)} className="text-[10px] text-studio-textMuted hover:text-studio-text">Cancel</button>
                                  <button onClick={() => handleUpdateProgressSubmit(req.requirement_id)} className="px-2 py-0.5 bg-studio-accent text-studio-bg text-[10px] font-bold rounded">Save</button>
                                </div>
                              </div>
                            ) : (
                              <div className="text-right flex items-center gap-4">
                                <div className="space-y-0.5">
                                  <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
                                    req.status === 'Completed' ? 'bg-studio-success/20 text-studio-success border border-studio-success/30' :
                                    req.status === 'In Progress' ? 'bg-studio-accent/20 text-studio-accent border border-studio-accent/30' :
                                    'bg-studio-border/60 text-studio-textMuted'
                                  }`}>
                                    {req.status}
                                  </span>
                                  <div className="text-xs text-studio-text font-bold mt-1">{req.completion_percentage}%</div>
                                </div>
                                
                                {/* Edit Button for Composer/PM/Admin */}
                                {(user.role !== 'Client') && (
                                  <button
                                    onClick={() => {
                                      setEditingReqId(req.requirement_id);
                                      setEditProgress(req.completion_percentage);
                                      setEditStatus(req.status);
                                    }}
                                    className="p-1 hover:text-studio-accent text-studio-textMuted transition-colors"
                                  >
                                    <Clock className="w-4.5 h-4.5" />
                                  </button>
                                )}

                                {/* Delete Button */}
                                {(user.role === 'Admin' || user.role === 'Project Manager') && (
                                  <button
                                    onClick={() => handleDeleteRequirement(req.requirement_id)}
                                    className="p-1 hover:text-studio-danger text-studio-textMuted transition-colors"
                                  >
                                    <Trash2 className="w-4.5 h-4.5" />
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* 2. Revision Logs Tab */}
            {activeTab === 'revisions' && (
              <div className="space-y-6">
                <h3 className="text-base font-semibold text-studio-text">Client Review & Revision Logs</h3>

                {/* Log revision input form */}
                <form onSubmit={handleAddRevisionSubmit} className="space-y-3">
                  <textarea
                    placeholder={
                      user.role === 'Client' 
                        ? "List style change requests, BPM alterations, stems required, or timeline delays..." 
                        : "Log feedback or change orders discussed with the client..."
                    }
                    rows="3"
                    value={revisionComments}
                    onChange={(e) => setRevisionComments(e.target.value)}
                    required
                    className="bg-studio-bg border border-studio-border text-studio-text block w-full px-3 py-2 rounded-xl text-xs focus:outline-none focus:border-studio-accent"
                  />
                  <div className="flex justify-between items-center">
                    <p className="text-[10px] text-studio-textMuted leading-normal">
                      {user.role === 'Client' 
                        ? 'Note: Submitting feedback will automatically transition the status to "Revision Requested".' 
                        : 'Submitting comments records details to the change history logs.'}
                    </p>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-studio-pink hover:opacity-90 rounded-lg text-xs font-bold text-white shadow-glow-pink"
                    >
                      Log Feedback
                    </button>
                  </div>
                </form>

                {/* Revisions Feed */}
                <div className="space-y-4 pt-4 border-t border-studio-border/50">
                  {revisions.length === 0 ? (
                    <div className="py-12 text-center text-studio-textMuted text-xs">
                      No revision comments recorded.
                    </div>
                  ) : (
                    revisions.map(rev => (
                      <div key={rev.revision_id} className="bg-studio-bg/60 border border-studio-border p-4 rounded-xl space-y-2">
                        <div className="flex justify-between text-[11px] text-studio-textMuted font-bold">
                          <span className="text-studio-accent">Revision Item #{rev.revision_id}</span>
                          <span>{rev.revision_date}</span>
                        </div>
                        <p className="text-xs text-studio-text leading-relaxed whitespace-pre-wrap">{rev.comments}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* 3. Studio Assets Files Tab */}
            {activeTab === 'files' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-base font-semibold text-studio-text">Reference Tracks & Completed Mixes</h3>
                </div>

                {/* Mock Upload Form */}
                <form onSubmit={handleMockUpload} className="bg-studio-bg border border-studio-border p-4 rounded-xl space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-studio-accent">Register Track / File Attachment</h4>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      placeholder="Filename (e.g. IronManTheme_Draft_V2.wav)"
                      value={mockFileName}
                      onChange={(e) => setMockFileName(e.target.value)}
                      required
                      className="bg-studio-card border border-studio-border text-studio-text flex-1 px-3 py-2 rounded-lg text-xs focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="flex items-center justify-center gap-1.5 px-4 py-2 bg-studio-pink hover:opacity-90 text-xs font-bold text-white rounded-lg shadow-glow-pink whitespace-nowrap"
                    >
                      <Upload className="w-4 h-4" />
                      <span>Upload Reference</span>
                    </button>
                  </div>
                </form>

                {/* Files List */}
                <div className="space-y-3 pt-2">
                  {files.length === 0 ? (
                    <div className="py-12 text-center text-studio-textMuted text-xs">
                      No assets or audio files referenced.
                    </div>
                  ) : (
                    files.map(f => (
                      <div key={f.file_id} className="bg-studio-bg/60 border border-studio-border p-3 rounded-xl flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded bg-studio-border flex items-center justify-center text-studio-text">
                            <FileText className="w-5 h-5 text-studio-accent" />
                          </div>
                          <div className="space-y-0.5">
                            <p className="text-xs font-semibold text-studio-text">{f.file_name}</p>
                            <span className="text-[10px] text-studio-textMuted">Uploaded: {f.uploaded_at}</span>
                          </div>
                        </div>
                        <a 
                          href="#" 
                          onClick={(e) => { e.preventDefault(); alert(`Downloading file from: ${f.file_path}`); }}
                          className="text-xs font-semibold text-studio-accent hover:underline"
                        >
                          Download
                        </a>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* 4. Audit Logs Tab */}
            {activeTab === 'logs' && (
              <div className="space-y-4">
                <h3 className="text-base font-semibold text-studio-text mb-4">Complete System Audit Logs</h3>
                <div className="space-y-4 max-h-[450px] overflow-y-auto pr-1">
                  {auditLogs.length === 0 ? (
                    <div className="py-12 text-center text-studio-textMuted text-xs">
                      No audit history tracked.
                    </div>
                  ) : (
                    auditLogs.map(log => (
                      <div key={log.log_id} className="flex gap-3 text-xs leading-normal pb-3 border-b border-studio-border/30 last:border-0">
                        <div className="w-1.5 h-1.5 rounded-full bg-studio-accent mt-1.5 flex-shrink-0"></div>
                        <div className="space-y-0.5 flex-1">
                          <p className="text-studio-text font-normal">{log.action}</p>
                          <span className="text-[10px] text-studio-textMuted font-medium">{log.created_at}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

          </div>
        </div>

      </div>
    </div>
  );
};

export default ProjectDetail;
