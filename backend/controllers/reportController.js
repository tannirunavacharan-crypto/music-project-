const { query } = require('../config/db');

exports.getReportsSummary = async (req, res) => {
  const { role, email } = req.user;

  try {
    let projectFilter = 'WHERE 1=1';
    const params = [];

    if (role === 'Client') {
      projectFilter = 'WHERE client_id = (SELECT client_id FROM clients WHERE LOWER(email) = ? LIMIT 1)';
      params.push(email.toLowerCase());
    }

    // 1. Status distribution
    const statusDistribution = await query(
      `SELECT status, COUNT(*) as count 
       FROM projects 
       ${projectFilter} 
       GROUP BY status`,
      params
    );

    // 2. Project types distribution
    const typeDistribution = await query(
      `SELECT project_type, COUNT(*) as count 
       FROM projects 
       ${projectFilter} 
       GROUP BY project_type`,
      params
    );

    // 3. Financial/Budget Summary
    const budgetSummary = await query(
      `SELECT SUM(budget) as total_budget, AVG(budget) as avg_budget 
       FROM projects 
       ${projectFilter}`,
      params
    );

    // 4. Revision summary (Revisions per project)
    const revisionSummary = await query(
      `SELECT p.project_name, COUNT(r.revision_id) as revision_count 
       FROM projects p
       LEFT JOIN revisions r ON p.project_id = r.project_id
       ${role === 'Client' ? 'WHERE p.client_id = (SELECT client_id FROM clients WHERE LOWER(email) = ? LIMIT 1)' : ''}
       GROUP BY p.project_id`,
      role === 'Client' ? [email.toLowerCase()] : []
    );

    // 5. Overdue / Close deadlines
    const currentTimestamp = new Date().toISOString().substring(0, 10);
    const deadlineAlerts = await query(
      `SELECT project_id, project_name, timeline, status 
       FROM projects 
       ${projectFilter} AND status NOT IN ('Approved', 'Delivered') AND timeline < ?`,
      [...params, currentTimestamp]
    );

    res.json({
      statusDistribution,
      typeDistribution,
      budgetSummary: {
        totalBudget: budgetSummary[0].total_budget || 0,
        avgBudget: budgetSummary[0].avg_budget || 0
      },
      revisionSummary,
      deadlineAlerts
    });
  } catch (err) {
    console.error('Fetch reports summary error:', err);
    res.status(500).json({ message: 'Server error generating reports summary.' });
  }
};

// CSV Export Endpoint
exports.exportProjectsCSV = async (req, res) => {
  const { role, email } = req.user;
  
  try {
    let sql = `
      SELECT p.project_id, p.project_name, p.project_type, p.genre, p.mood_theme, 
             p.delivery_format, p.timeline, p.revision_rounds, p.budget, p.status,
             c.company_name as client_name
      FROM projects p
      JOIN clients c ON p.client_id = c.client_id
      WHERE 1=1
    `;
    const params = [];

    if (role === 'Client') {
      sql += ` AND LOWER(c.email) = ?`;
      params.push(email.toLowerCase());
    }

    const projects = await query(sql, params);

    // Construct CSV string
    const csvHeaders = 'Project ID,Project Name,Client,Type,Genre,Mood/Theme,Delivery Format,Timeline,Revision Rounds,Budget,Status\n';
    const csvRows = projects.map(p => {
      const escape = (val) => {
        if (val === null || val === undefined) return '';
        const str = String(val).replace(/"/g, '""');
        return `"${str}"`;
      };
      return [
        p.project_id,
        escape(p.project_name),
        escape(p.client_name),
        escape(p.project_type),
        escape(p.genre),
        escape(p.mood_theme),
        escape(p.delivery_format),
        escape(p.timeline),
        p.revision_rounds,
        p.budget,
        escape(p.status)
      ].join(',');
    }).join('\n');

    const csvContent = csvHeaders + csvRows;

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="music_projects_report.csv"');
    res.status(200).send(csvContent);
  } catch (err) {
    console.error('Export CSV error:', err);
    res.status(500).json({ message: 'Server error exporting CSV.' });
  }
};
