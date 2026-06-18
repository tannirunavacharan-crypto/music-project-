import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  Search, 
  Filter, 
  ChevronUp, 
  ChevronDown, 
  Eye, 
  Trash2, 
  Sliders,
  ChevronLeft,
  ChevronRight,
  Music,
  PlusSquare
} from 'lucide-react';

const Projects = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // State Management
  const [projects, setProjects] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 10, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [sortBy, setSortBy] = useState('project_id');
  const [sortOrder, setSortOrder] = useState('DESC');
  const [page, setPage] = useState(1);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const res = await api.get('/projects', {
        params: {
          search,
          status: statusFilter,
          type: typeFilter,
          sortBy,
          sortOrder,
          page,
          limit: 10
        }
      });
      setProjects(res.data.projects);
      setPagination(res.data.pagination);
    } catch (err) {
      console.error('Error fetching projects:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Debounce search slightly to avoid excessive calls
    const handler = setTimeout(() => {
      fetchProjects();
    }, 300);
    return () => clearTimeout(handler);
  }, [search, statusFilter, typeFilter, sortBy, sortOrder, page]);

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'ASC' ? 'DESC' : 'ASC');
    } else {
      setSortBy(field);
      setSortOrder('ASC');
    }
    setPage(1);
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to permanently delete this project?')) return;
    
    try {
      await api.delete(`/projects/${id}`);
      fetchProjects();
    } catch (err) {
      alert(err.response?.data?.message || 'Error deleting project');
    }
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      'New': 'bg-studio-border/80 text-studio-text',
      'Brief Received': 'bg-studio-purple/20 text-studio-accent border-studio-accent/30',
      'In Progress': 'bg-studio-accent/10 text-studio-accent border-studio-accent/20',
      'Composition': 'bg-studio-pink/10 text-studio-pink border-studio-pink/20',
      'Recording': 'bg-studio-pink/20 text-studio-pink border-studio-pink/30',
      'Mixing': 'bg-studio-purple/30 text-studio-text border-studio-purple/40',
      'Mastering': 'bg-studio-purple/40 text-white border-studio-purple/50',
      'Client Review': 'bg-studio-gold/15 text-studio-gold border-studio-gold/30 animate-pulse',
      'Revision Requested': 'bg-studio-pink/35 text-white border-studio-pink/50',
      'Approved': 'bg-studio-success/20 text-studio-success border-studio-success/30',
      'Delivered': 'bg-studio-success/30 text-white border-studio-success/50'
    };
    const style = statusMap[status] || 'bg-studio-card text-studio-textMuted';
    return (
      <span className={`px-2.5 py-1 text-[11px] font-bold rounded-full border ${style}`}>
        {status}
      </span>
    );
  };

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto">
      {/* Title Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-studio-text">Studio Projects</h1>
          <p className="text-studio-textMuted mt-1">
            Browse, filter, and track statuses of all audio briefs, track timelines, and compositions.
          </p>
        </div>

        {(user.role === 'Admin' || user.role === 'Project Manager' || user.role === 'Client') && (
          <Link
            to="/projects/new"
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-studio-bg bg-studio-accent glow-on-hover transition-all"
          >
            <PlusSquare className="w-4.5 h-4.5" />
            <span>Publish New Brief</span>
          </Link>
        )}
      </div>

      {/* Filter / Search Panel */}
      <div className="bg-studio-card border border-studio-border p-4 rounded-xl flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="relative w-full md:w-80">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-studio-textMuted">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search projects..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="bg-studio-bg/60 border border-studio-border text-studio-text block w-full pl-10 pr-3 py-2 rounded-lg text-sm focus:outline-none focus:border-studio-accent transition-all"
          />
        </div>

        <div className="flex flex-wrap gap-4 w-full md:w-auto items-center justify-end">
          <div className="flex items-center gap-2">
            <Filter className="w-4.5 h-4.5 text-studio-textMuted" />
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              className="bg-studio-bg border border-studio-border text-studio-text px-3 py-1.5 rounded-lg text-xs focus:outline-none"
            >
              <option value="">All Statuses</option>
              <option value="New">New</option>
              <option value="Brief Received">Brief Received</option>
              <option value="In Progress">In Progress</option>
              <option value="Composition">Composition</option>
              <option value="Recording">Recording</option>
              <option value="Mixing">Mixing</option>
              <option value="Mastering">Mastering</option>
              <option value="Client Review">Client Review</option>
              <option value="Revision Requested">Revision Requested</option>
              <option value="Approved">Approved</option>
              <option value="Delivered">Delivered</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <Sliders className="w-4.5 h-4.5 text-studio-textMuted" />
            <select
              value={typeFilter}
              onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }}
              className="bg-studio-bg border border-studio-border text-studio-text px-3 py-1.5 rounded-lg text-xs focus:outline-none"
            >
              <option value="">All Types</option>
              <option value="Film">Film</option>
              <option value="Brand">Brand</option>
              <option value="Event">Event</option>
            </select>
          </div>
        </div>
      </div>

      {/* Projects Table */}
      <div className="bg-studio-card border border-studio-border rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-studio-border bg-studio-bg/30 text-studio-textMuted text-xs font-semibold uppercase tracking-wider">
                <th 
                  onClick={() => handleSort('project_name')}
                  className="px-6 py-4 cursor-pointer hover:text-studio-text select-none"
                >
                  <div className="flex items-center gap-1">
                    <span>Project Name</span>
                    {sortBy === 'project_name' && (sortOrder === 'ASC' ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />)}
                  </div>
                </th>
                <th className="px-6 py-4">Client</th>
                <th 
                  onClick={() => handleSort('project_type')}
                  className="px-6 py-4 cursor-pointer hover:text-studio-text select-none"
                >
                  <div className="flex items-center gap-1">
                    <span>Type</span>
                    {sortBy === 'project_type' && (sortOrder === 'ASC' ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />)}
                  </div>
                </th>
                <th className="px-6 py-4">References</th>
                <th className="px-6 py-4">Delivery Format</th>
                <th 
                  onClick={() => handleSort('timeline')}
                  className="px-6 py-4 cursor-pointer hover:text-studio-text select-none"
                >
                  <div className="flex items-center gap-1">
                    <span>Timeline</span>
                    {sortBy === 'timeline' && (sortOrder === 'ASC' ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />)}
                  </div>
                </th>
                <th 
                  onClick={() => handleSort('status')}
                  className="px-6 py-4 cursor-pointer hover:text-studio-text select-none"
                >
                  <div className="flex items-center gap-1">
                    <span>Status</span>
                    {sortBy === 'status' && (sortOrder === 'ASC' ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />)}
                  </div>
                </th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-studio-border/60 text-sm">
              {loading ? (
                <tr>
                  <td colSpan="8" className="text-center py-20">
                    <div className="w-8 h-8 border-2 border-studio-border border-t-studio-accent rounded-full animate-spin mx-auto"></div>
                  </td>
                </tr>
              ) : projects.length === 0 ? (
                <tr>
                  <td colSpan="8" className="text-center py-16 text-studio-textMuted">
                    <Music className="w-10 h-10 text-studio-border mx-auto mb-2" />
                    <p className="font-semibold text-studio-text">No Projects Found</p>
                    <p className="text-xs text-studio-textMuted mt-1">Modify filters or add a new project brief.</p>
                  </td>
                </tr>
              ) : (
                projects.map((p) => (
                  <tr 
                    key={p.project_id} 
                    onClick={() => navigate(`/projects/${p.project_id}`)}
                    className="hover:bg-studio-cardHover/50 transition-colors cursor-pointer group"
                  >
                    <td className="px-6 py-4 font-semibold text-studio-text group-hover:text-studio-accent transition-colors">
                      {p.project_name}
                    </td>
                    <td className="px-6 py-4 text-studio-textMuted font-medium">{p.company_name}</td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-0.5 rounded bg-studio-bg border border-studio-border text-[10px] uppercase font-bold tracking-wider text-studio-textMuted">
                        {p.project_type}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-studio-textMuted max-w-xs truncate" title={p.reference_tracks}>
                      {p.reference_tracks || '--'}
                    </td>
                    <td className="px-6 py-4 text-studio-textMuted text-xs">{p.delivery_format || '--'}</td>
                    <td className="px-6 py-4 font-medium text-studio-textMuted">{p.timeline || '--'}</td>
                    <td className="px-6 py-4">{getStatusBadge(p.status)}</td>
                    <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-3">
                        <Link 
                          to={`/projects/${p.project_id}`} 
                          title="View Details"
                          className="p-1.5 text-studio-textMuted hover:text-studio-accent rounded-lg hover:bg-studio-cardHover transition-all"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        {(user.role === 'Admin' || user.role === 'Project Manager') && (
                          <button 
                            onClick={(e) => handleDelete(p.project_id, e)}
                            title="Delete Project"
                            className="p-1.5 text-studio-textMuted hover:text-studio-danger rounded-lg hover:bg-studio-cardHover transition-all"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Panel */}
        {pagination.pages > 1 && (
          <div className="px-6 py-4 bg-studio-bg/20 border-t border-studio-border flex justify-between items-center text-xs">
            <span className="text-studio-textMuted font-medium">
              Showing page {pagination.page} of {pagination.pages} ({pagination.total} total projects)
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setPage(p => Math.max(p - 1, 1))}
                disabled={page === 1}
                className="p-2 border border-studio-border text-studio-textMuted hover:text-studio-text rounded-lg disabled:opacity-40 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setPage(p => Math.min(p + 1, pagination.pages))}
                disabled={page === pagination.pages}
                className="p-2 border border-studio-border text-studio-textMuted hover:text-studio-text rounded-lg disabled:opacity-40 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Projects;
