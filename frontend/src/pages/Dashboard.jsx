import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  Music, 
  Layers, 
  CheckCircle, 
  HelpCircle, 
  Calendar, 
  Activity, 
  ArrowRight,
  PlusSquare,
  TrendingUp
} from 'lucide-react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    summary: { totalProjects: 0, activeProjects: 0, completedProjects: 0, pendingRevisions: 0 },
    upcomingDeadlines: [],
    recentActivity: [],
    metrics: { statusDistribution: [], typeDistribution: [] }
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const res = await api.get('/dashboard/summary');
        setData(res.data);
      } catch (err) {
        console.error('Error fetching dashboard summary:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-4rem)]">
        <div className="w-10 h-10 border-4 border-studio-border border-t-studio-accent rounded-full animate-spin"></div>
      </div>
    );
  }

  const { summary, upcomingDeadlines, recentActivity, metrics } = data;

  // Chart 1: Status Distribution (Doughnut)
  const statusLabels = metrics.statusDistribution.map(item => item.status);
  const statusValues = metrics.statusDistribution.map(item => item.count);
  const statusColors = [
    '#00f2fe', // Electric cyan
    '#f72585', // Hot pink
    '#7b2cbf', // Purple
    '#f5a623', // Gold
    '#10b981', // Green
    '#3b82f6', // Blue
    '#ec4899', // Pink
    '#8b5cf6', // Violet
    '#f43f5e', // Rose
    '#6b7280'  // Gray
  ];

  const doughnutData = {
    labels: statusLabels,
    datasets: [{
      data: statusValues,
      backgroundColor: statusColors.slice(0, statusLabels.length),
      borderColor: '#11121c',
      borderWidth: 2,
    }]
  };

  const doughnutOptions = {
    plugins: {
      legend: {
        position: 'right',
        labels: {
          color: '#8a94a6',
          font: { family: 'Outfit', size: 11 }
        }
      }
    },
    maintainAspectRatio: false
  };

  // Chart 2: Project Type Distribution (Bar)
  const typeLabels = metrics.typeDistribution.map(item => item.project_type);
  const typeValues = metrics.typeDistribution.map(item => item.count);

  const barData = {
    labels: typeLabels,
    datasets: [{
      label: 'Projects',
      data: typeValues,
      backgroundColor: 'rgba(247, 37, 133, 0.7)',
      borderColor: '#f72585',
      borderWidth: 1.5,
      borderRadius: 6
    }]
  };

  const barOptions = {
    responsive: true,
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: '#8a94a6', font: { family: 'Outfit' } }
      },
      y: {
        grid: { color: '#222336' },
        ticks: { color: '#8a94a6', font: { family: 'Outfit' }, stepSize: 1 }
      }
    },
    plugins: {
      legend: { display: false }
    },
    maintainAspectRatio: false
  };

  return (
    <div className="space-y-8 p-6 max-w-[1600px] mx-auto">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-studio-text">
            Studio Dashboard
          </h1>
          <p className="text-studio-textMuted mt-1">
            Welcome back, <span className="text-studio-accent font-semibold">{user.name}</span>. You have access as a <span className="uppercase text-xs font-bold px-1.5 py-0.5 border border-studio-accent text-studio-accent rounded">{user.role}</span>.
          </p>
        </div>
        
        {/* Quick action buttons based on role */}
        {(user.role === 'Admin' || user.role === 'Project Manager' || user.role === 'Client') && (
          <Link
            to="/projects/new"
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-studio-bg bg-studio-accent glow-on-hover self-start transition-all"
          >
            <PlusSquare className="w-4.5 h-4.5" />
            <span>Create New Brief</span>
          </Link>
        )}
      </div>

      {/* Counters Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-studio-card border border-studio-border p-5 rounded-2xl flex items-center gap-4 shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-studio-purple/15 flex items-center justify-center text-studio-purple">
            <Music className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-studio-textMuted uppercase font-medium tracking-wider">Total Projects</p>
            <h3 className="text-2xl font-bold mt-0.5 text-studio-text">{summary.totalProjects}</h3>
          </div>
        </div>

        <div className="bg-studio-card border border-studio-border p-5 rounded-2xl flex items-center gap-4 shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-studio-accent/15 flex items-center justify-center text-studio-accent">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-studio-textMuted uppercase font-medium tracking-wider">Active Production</p>
            <h3 className="text-2xl font-bold mt-0.5 text-studio-text">{summary.activeProjects}</h3>
          </div>
        </div>

        <div className="bg-studio-card border border-studio-border p-5 rounded-2xl flex items-center gap-4 shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-studio-success/15 flex items-center justify-center text-studio-success">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-studio-textMuted uppercase font-medium tracking-wider">Completed Projects</p>
            <h3 className="text-2xl font-bold mt-0.5 text-studio-text">{summary.completedProjects}</h3>
          </div>
        </div>

        <div className="bg-studio-card border border-studio-border p-5 rounded-2xl flex items-center gap-4 shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-studio-pink/15 flex items-center justify-center text-studio-pink">
            <HelpCircle className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <p className="text-xs text-studio-textMuted uppercase font-medium tracking-wider">Pending Revisions</p>
            <h3 className="text-2xl font-bold mt-0.5 text-studio-text">{summary.pendingRevisions}</h3>
          </div>
        </div>
      </div>

      {/* Charts section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Chart 1 Card */}
        <div className="bg-studio-card border border-studio-border p-6 rounded-2xl">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-base font-semibold text-studio-text tracking-wide flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-studio-accent" />
              <span>Project Workflow Status Distribution</span>
            </h3>
          </div>
          <div className="h-64 relative">
            {statusLabels.length === 0 ? (
              <div className="absolute inset-0 flex items-center justify-center text-studio-textMuted">
                No project data available.
              </div>
            ) : (
              <Doughnut data={doughnutData} options={doughnutOptions} />
            )}
          </div>
        </div>

        {/* Chart 2 Card */}
        <div className="bg-studio-card border border-studio-border p-6 rounded-2xl">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-base font-semibold text-studio-text tracking-wide flex items-center gap-2">
              <Layers className="w-5 h-5 text-studio-pink" />
              <span>Composition Types Breakdown</span>
            </h3>
          </div>
          <div className="h-64 relative">
            {typeLabels.length === 0 ? (
              <div className="absolute inset-0 flex items-center justify-center text-studio-textMuted">
                No project data available.
              </div>
            ) : (
              <Bar data={barData} options={barOptions} />
            )}
          </div>
        </div>
      </div>

      {/* Deadlines and Activity lists */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Upcoming Deadlines (7 cols) */}
        <div className="bg-studio-card border border-studio-border p-6 rounded-2xl lg:col-span-7">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-base font-semibold text-studio-text flex items-center gap-2">
              <Calendar className="w-5 h-5 text-studio-gold" />
              <span>Upcoming Project Milestones</span>
            </h3>
            <Link to="/projects" className="text-xs font-semibold text-studio-accent hover:underline flex items-center gap-1">
              <span>All Projects</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-4">
            {upcomingDeadlines.length === 0 ? (
              <div className="py-12 text-center text-studio-textMuted text-sm">
                No upcoming production deadlines.
              </div>
            ) : (
              upcomingDeadlines.map((p) => (
                <div 
                  key={p.project_id}
                  onClick={() => navigate(`/projects/${p.project_id}`)}
                  className="bg-studio-bg/60 border border-studio-border hover:border-studio-accent/40 p-4 rounded-xl flex justify-between items-center gap-4 cursor-pointer transition-all hover:scale-[1.01]"
                >
                  <div className="space-y-1">
                    <h4 className="font-semibold text-sm text-studio-text">{p.project_name}</h4>
                    <div className="flex items-center gap-3 text-xs text-studio-textMuted">
                      <span className="px-2 py-0.5 rounded bg-studio-border/60 text-studio-text text-[10px] uppercase font-bold tracking-wider">{p.project_type}</span>
                      <span>Due Date: {p.timeline}</span>
                    </div>
                  </div>
                  <span className="text-xs px-2.5 py-1 rounded-full font-bold bg-studio-purple/10 text-studio-accent border border-studio-accent/25">
                    {p.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Activity (5 cols) */}
        <div className="bg-studio-card border border-studio-border p-6 rounded-2xl lg:col-span-5">
          <div className="mb-6">
            <h3 className="text-base font-semibold text-studio-text flex items-center gap-2">
              <Activity className="w-5 h-5 text-studio-pink" />
              <span>Live Activity Logs</span>
            </h3>
          </div>

          <div className="space-y-4 max-h-[340px] overflow-y-auto pr-1">
            {recentActivity.length === 0 ? (
              <div className="py-12 text-center text-studio-textMuted text-sm">
                No activity logged yet.
              </div>
            ) : (
              recentActivity.map((log) => (
                <div key={log.log_id} className="flex gap-3 text-xs leading-normal">
                  <div className="w-1.5 h-1.5 rounded-full bg-studio-pink mt-1.5 flex-shrink-0"></div>
                  <div className="space-y-0.5">
                    <p className="text-studio-text font-normal">
                      {log.action}{' '}
                      <Link to={`/projects/${log.project_id}`} className="text-studio-accent hover:underline font-semibold">
                        ({log.project_name})
                      </Link>
                    </p>
                    <span className="text-[10px] text-studio-textMuted font-medium">{log.created_at}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
