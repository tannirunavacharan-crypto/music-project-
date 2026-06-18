import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  BarChart2, 
  Download, 
  TrendingUp, 
  IndianRupee, 
  AlertTriangle,
  RefreshCw,
  PieChart
} from 'lucide-react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

const Reports = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [reportData, setReportData] = useState({
    statusDistribution: [],
    typeDistribution: [],
    budgetSummary: { totalBudget: 0, avgBudget: 0 },
    revisionSummary: [],
    deadlineAlerts: []
  });

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const res = await api.get('/reports/summary');
        setReportData(res.data);
      } catch (err) {
        console.error('Error fetching reports summary:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  const handleExportCSV = () => {
    // Triggers download from API
    const token = localStorage.getItem('token');
    const downloadUrl = `http://localhost:5000/api/reports/export/csv?token=${token}`;
    
    // To make sure JWT auth works, we can also request using axios blob or window.open
    // Since our backend takes JWT in Authorization, window.open might fail if it doesn't support query parameters.
    // Wait, let's look at the backend code for export:
    // It verifies token using verifyToken. verifyToken gets authorization header or token query parameter?
    // Wait! Let's check how verifyToken in backend/middleware/auth.js behaves:
    // `const authHeader = req.headers['authorization']; const token = authHeader && authHeader.split(' ')[1];`
    // Oh! It ONLY looks in headers! It does NOT check queries.
    // How can we download files if it only checks headers?
    // We can fetch the file as a Blob using axios/api, and then trigger a browser-level file save!
    // This is incredibly robust, works 100% of the time, and keeps the API secure!
    // Let's implement this blob download client logic.
    // Let's check:
    api.get('/reports/export/csv', { responseType: 'blob' })
      .then((res) => {
        const url = window.URL.createObjectURL(new Blob([res.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `music_projects_report_${Date.now()}.csv`);
        document.body.appendChild(link);
        link.click();
        link.remove();
      })
      .catch((err) => {
        alert('Failed to export CSV report.');
        console.error(err);
      });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-4rem)]">
        <div className="w-10 h-10 border-4 border-studio-border border-t-studio-accent rounded-full animate-spin"></div>
      </div>
    );
  }

  const { statusDistribution, typeDistribution, budgetSummary, revisionSummary, deadlineAlerts } = reportData;

  // Chart 1: Status Distribution
  const statusLabels = statusDistribution.map(s => s.status);
  const statusValues = statusDistribution.map(s => s.count);
  const statusColors = ['#00f2fe', '#f72585', '#7b2cbf', '#f5a623', '#10b981', '#3b82f6'];

  const statusChartData = {
    labels: statusLabels,
    datasets: [{
      data: statusValues,
      backgroundColor: statusColors.slice(0, statusLabels.length),
      borderColor: '#11121c',
      borderWidth: 2,
    }]
  };

  // Chart 2: Revision count per project
  const revisionLabels = revisionSummary.map(r => r.project_name);
  const revisionValues = revisionSummary.map(r => r.revision_count);

  const revisionChartData = {
    labels: revisionLabels,
    datasets: [{
      label: 'Revision Comments Count',
      data: revisionValues,
      backgroundColor: 'rgba(0, 242, 254, 0.7)',
      borderColor: '#00f2fe',
      borderWidth: 1.5,
      borderRadius: 6
    }]
  };

  return (
    <div className="p-6 space-y-8 max-w-[1600px] mx-auto">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-studio-text flex items-center gap-2">
            <BarChart2 className="w-8 h-8 text-studio-pink" />
            <span>Reports & Production Analytics</span>
          </h1>
          <p className="text-studio-textMuted mt-1">
            Analyze production output, status flow patterns, budget metrics, and client feedback histories.
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-white bg-studio-pink glow-pink-on-hover transition-all"
        >
          <Download className="w-4.5 h-4.5" />
          <span>Export Database (CSV)</span>
        </button>
      </div>

      {/* Stats Counter Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-studio-card border border-studio-border p-5 rounded-2xl flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-studio-success/15 flex items-center justify-center text-studio-success">
            <IndianRupee className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-studio-textMuted uppercase font-semibold tracking-wider">Total Contract Volume</p>
            <h3 className="text-2xl font-bold mt-0.5 text-studio-text">
              ₹{parseFloat(budgetSummary.totalBudget || 0).toLocaleString()}
            </h3>
          </div>
        </div>

        <div className="bg-studio-card border border-studio-border p-5 rounded-2xl flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-studio-accent/15 flex items-center justify-center text-studio-accent">
            <IndianRupee className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-studio-textMuted uppercase font-semibold tracking-wider">Average Budget per Project</p>
            <h3 className="text-2xl font-bold mt-0.5 text-studio-text">
              ₹{Math.round(budgetSummary.avgBudget || 0).toLocaleString()}
            </h3>
          </div>
        </div>

        <div className="bg-studio-card border border-studio-border p-5 rounded-2xl flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-studio-pink/15 flex items-center justify-center text-studio-pink">
            <RefreshCw className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-studio-textMuted uppercase font-semibold tracking-wider">Track Revision Runs</p>
            <h3 className="text-2xl font-bold mt-0.5 text-studio-text">
              {revisionSummary.reduce((acc, curr) => acc + curr.revision_count, 0)} Total Comments
            </h3>
          </div>
        </div>
      </div>

      {/* Visual Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Doughnut Chart */}
        <div className="bg-studio-card border border-studio-border p-6 rounded-2xl">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-studio-accent flex items-center gap-2 mb-6">
            <PieChart className="w-5 h-5 text-studio-accent" />
            <span>Workflow Status Distribution</span>
          </h3>
          <div className="h-64 relative">
            {statusLabels.length === 0 ? (
              <div className="absolute inset-0 flex items-center justify-center text-studio-textMuted text-xs">No project metadata recorded.</div>
            ) : (
              <Doughnut data={statusChartData} options={{ maintainAspectRatio: false }} />
            )}
          </div>
        </div>

        {/* Bar Chart */}
        <div className="bg-studio-card border border-studio-border p-6 rounded-2xl">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-studio-pink flex items-center gap-2 mb-6">
            <RefreshCw className="w-5 h-5 text-studio-pink animate-spin" style={{ animationDuration: '8s' }} />
            <span>Revision Comments per Project</span>
          </h3>
          <div className="h-64 relative">
            {revisionLabels.length === 0 ? (
              <div className="absolute inset-0 flex items-center justify-center text-studio-textMuted text-xs">No revision events cataloged.</div>
            ) : (
              <Bar 
                data={revisionChartData} 
                options={{ 
                  maintainAspectRatio: false, 
                  scales: { 
                    x: { ticks: { color: '#8a94a6', font: { family: 'Outfit' } }, grid: { display: false } },
                    y: { ticks: { color: '#8a94a6', font: { family: 'Outfit' }, stepSize: 1 }, grid: { color: '#222336' } } 
                  },
                  plugins: { legend: { display: false } }
                }} 
              />
            )}
          </div>
        </div>
      </div>

      {/* Deadlines Warnings Board */}
      <div className="bg-studio-card border border-studio-border p-6 rounded-2xl">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-studio-gold flex items-center gap-2 mb-4">
          <AlertTriangle className="w-5 h-5 text-studio-gold animate-bounce" />
          <span>Timeline Warnings (Overdue active projects)</span>
        </h3>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-studio-border bg-studio-bg/30 text-studio-textMuted font-bold uppercase tracking-wider">
                <th className="px-4 py-3">Project Name</th>
                <th className="px-4 py-3">Due Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Warning</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-studio-border/50">
              {deadlineAlerts.length === 0 ? (
                <tr>
                  <td colSpan="4" className="text-center py-6 text-studio-textMuted">
                    No active projects are currently overdue. Production is on track!
                  </td>
                </tr>
              ) : (
                deadlineAlerts.map(proj => (
                  <tr key={proj.project_id} className="hover:bg-studio-cardHover/30">
                    <td className="px-4 py-3 font-semibold text-studio-text">{proj.project_name}</td>
                    <td className="px-4 py-3 text-studio-danger font-bold">{proj.timeline}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 bg-studio-pink/20 text-studio-pink border border-studio-pink/30 rounded font-bold uppercase text-[9px]">
                        {proj.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-studio-gold font-bold text-right uppercase tracking-wider">
                      Overdue Timeline
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Reports;
