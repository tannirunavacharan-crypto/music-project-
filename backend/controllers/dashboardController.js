const { query } = require('../config/db');

exports.getDashboardSummary = async (req, res) => {
  const { role, email } = req.user;

  try {
    let projectFilter = 'WHERE 1=1';
    const params = [];

    if (role === 'Client') {
      projectFilter = 'WHERE client_id = (SELECT client_id FROM clients WHERE LOWER(email) = ? LIMIT 1)';
      params.push(email.toLowerCase());
    }

    // 1. Project counters
    const totalProjectsRows = await query(`SELECT COUNT(*) as count FROM projects ${projectFilter}`, params);
    const activeProjectsRows = await query(`SELECT COUNT(*) as count FROM projects ${projectFilter} AND status NOT IN ('Approved', 'Delivered')`, params);
    const completedProjectsRows = await query(`SELECT COUNT(*) as count FROM projects ${projectFilter} AND status IN ('Approved', 'Delivered')`, params);
    const pendingRevisionsRows = await query(`SELECT COUNT(*) as count FROM projects ${projectFilter} AND status = 'Revision Requested'`, params);

    // 2. Upcoming Deadlines
    const upcomingDeadlines = await query(
      `SELECT project_id, project_name, timeline, status, project_type 
       FROM projects 
       ${projectFilter} AND status NOT IN ('Approved', 'Delivered') AND timeline IS NOT NULL 
       ORDER BY timeline ASC LIMIT 5`,
      params
    );

    // 3. Recent Activity (Audit logs)
    let recentActivitySql = `
      SELECT al.*, p.project_name 
      FROM audit_logs al
      JOIN projects p ON al.project_id = p.project_id
    `;
    const activityParams = [];
    if (role === 'Client') {
      recentActivitySql += ` WHERE p.client_id = (SELECT client_id FROM clients WHERE LOWER(email) = ? LIMIT 1)`;
      activityParams.push(email.toLowerCase());
    }
    recentActivitySql += ` ORDER BY al.log_id DESC LIMIT 8`;
    const recentActivity = await query(recentActivitySql, activityParams);

    // 4. Performance Metrics (Projects by status & projects by type)
    const statusDistribution = await query(
      `SELECT status, COUNT(*) as count 
       FROM projects 
       ${projectFilter} 
       GROUP BY status`,
      params
    );

    const typeDistribution = await query(
      `SELECT project_type, COUNT(*) as count 
       FROM projects 
       ${projectFilter} 
       GROUP BY project_type`,
      params
    );

    res.json({
      summary: {
        totalProjects: totalProjectsRows[0].count,
        activeProjects: activeProjectsRows[0].count,
        completedProjects: completedProjectsRows[0].count,
        pendingRevisions: pendingRevisionsRows[0].count
      },
      upcomingDeadlines,
      recentActivity,
      metrics: {
        statusDistribution,
        typeDistribution
      }
    });
  } catch (err) {
    console.error('Fetch dashboard summary error:', err);
    res.status(500).json({ message: 'Server error generating dashboard summary.' });
  }
};
