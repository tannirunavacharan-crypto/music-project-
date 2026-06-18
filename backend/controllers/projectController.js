const { query } = require('../config/db');

// Helper to log audit actions
async function logAudit(projectId, action) {
  const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
  try {
    await query('INSERT INTO audit_logs (project_id, action, created_at) VALUES (?, ?, ?)', [projectId, action, timestamp]);
  } catch (err) {
    console.error('Audit log failed:', err);
  }
}

// Helper to check if a client can access a project
async function checkClientAccess(projectId, email) {
  const rows = await query(
    `SELECT p.project_id FROM projects p 
     JOIN clients c ON p.client_id = c.client_id 
     WHERE p.project_id = ? AND LOWER(c.email) = ?`,
    [projectId, email.toLowerCase()]
  );
  return rows.length > 0;
}

// GET all projects (Filtered by role, with search, pagination, and sorting)
exports.getProjects = async (req, res) => {
  const { role, email } = req.user;
  const { search, status, type, sortBy = 'project_id', sortOrder = 'DESC', limit = 100, page = 1 } = req.query;

  const offset = (parseInt(page) - 1) * parseInt(limit);
  let sql = `
    SELECT p.*, c.company_name, c.email as client_email 
    FROM projects p
    JOIN clients c ON p.client_id = c.client_id
    WHERE 1=1
  `;
  const params = [];

  // Filter based on client role
  if (role === 'Client') {
    sql += ` AND LOWER(c.email) = ?`;
    params.push(email.toLowerCase());
  }

  // Filter by status
  if (status) {
    sql += ` AND p.status = ?`;
    params.push(status);
  }

  // Filter by type
  if (type) {
    sql += ` AND p.project_type = ?`;
    params.push(type);
  }

  // Search filter
  if (search) {
    sql += ` AND (p.project_name LIKE ? OR p.genre LIKE ? OR p.mood_theme LIKE ?)`;
    const searchParam = `%${search}%`;
    params.push(searchParam, searchParam, searchParam);
  }

  // Sorting
  const allowedSortFields = ['project_id', 'project_name', 'project_type', 'timeline', 'status', 'budget'];
  const validSortField = allowedSortFields.includes(sortBy) ? sortBy : 'project_id';
  const validSortOrder = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
  sql += ` ORDER BY p.${validSortField} ${validSortOrder}`;

  // Pagination
  sql += ` LIMIT ? OFFSET ?`;
  params.push(parseInt(limit), offset);

  try {
    const projects = await query(sql, params);
    
    // Count total projects for pagination metadata
    let countSql = `
      SELECT COUNT(*) as count 
      FROM projects p
      JOIN clients c ON p.client_id = c.client_id
      WHERE 1=1
    `;
    const countParams = [];
    if (role === 'Client') {
      countSql += ` AND LOWER(c.email) = ?`;
      countParams.push(email.toLowerCase());
    }
    if (status) {
      countSql += ` AND p.status = ?`;
      countParams.push(status);
    }
    if (type) {
      countSql += ` AND p.project_type = ?`;
      countParams.push(type);
    }
    if (search) {
      countSql += ` AND (p.project_name LIKE ? OR p.genre LIKE ? OR p.mood_theme LIKE ?)`;
      const searchParam = `%${search}%`;
      countParams.push(searchParam, searchParam, searchParam);
    }
    
    const countResult = await query(countSql, countParams);
    const totalCount = countResult[0].count;

    res.json({
      projects,
      pagination: {
        total: totalCount,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(totalCount / limit)
      }
    });
  } catch (err) {
    console.error('Fetch projects error:', err);
    res.status(500).json({ message: 'Server error listing projects.' });
  }
};

// GET project by ID (With sub-resources)
exports.getProjectById = async (req, res) => {
  const projectId = req.params.id;
  const { role, email } = req.user;

  try {
    // 1. Enforce Role access check
    if (role === 'Client') {
      const hasAccess = await checkClientAccess(projectId, email);
      if (!hasAccess) {
        return res.status(403).json({ message: 'Access Denied. You cannot view this project.' });
      }
    }

    // 2. Fetch Project info
    const projectRows = await query(
      `SELECT p.*, c.company_name, c.email as client_email, c.contact_number as client_phone 
       FROM projects p
       JOIN clients c ON p.client_id = c.client_id
       WHERE p.project_id = ?`,
      [projectId]
    );

    if (projectRows.length === 0) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    const project = projectRows[0];

    // 3. Fetch Requirements
    const requirements = await query(
      `SELECT r.*, u.name as assigned_name, u.role as assigned_role 
       FROM requirements r
       LEFT JOIN users u ON r.assigned_to = u.id
       WHERE r.project_id = ? 
       ORDER BY r.requirement_id ASC`,
      [projectId]
    );

    // 4. Fetch Revisions
    const revisions = await query(
      'SELECT * FROM revisions WHERE project_id = ? ORDER BY revision_id DESC',
      [projectId]
    );

    // 5. Fetch Files
    const files = await query(
      'SELECT * FROM files WHERE project_id = ? ORDER BY file_id DESC',
      [projectId]
    );

    // 6. Fetch Audit Logs
    const auditLogs = await query(
      'SELECT * FROM audit_logs WHERE project_id = ? ORDER BY log_id DESC',
      [projectId]
    );

    res.json({
      project,
      requirements,
      revisions,
      files,
      auditLogs
    });
  } catch (err) {
    console.error('Fetch project details error:', err);
    res.status(500).json({ message: 'Server error retrieving project details.' });
  }
};

// POST Create project
exports.createProject = async (req, res) => {
  const {
    client_id,
    project_name,
    project_type,
    genre,
    mood_theme,
    reference_tracks,
    delivery_format,
    timeline,
    revision_rounds,
    budget,
    description,
    notes
  } = req.body;

  if (!client_id || !project_name || !project_type) {
    return res.status(400).json({ message: 'Client, Project Name, and Project Type are required.' });
  }

  try {
    const result = await query(
      `INSERT INTO projects (
        client_id, project_name, project_type, genre, mood_theme, reference_tracks, 
        delivery_format, timeline, revision_rounds, budget, description, notes, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New')`,
      [
        client_id,
        project_name,
        project_type,
        genre || null,
        mood_theme || null,
        reference_tracks || null,
        delivery_format || null,
        timeline || null,
        revision_rounds || 3,
        budget || 0.00,
        description || null,
        notes || null
      ]
    );

    const projectId = result.insertId;
    await logAudit(projectId, `Project created by ${req.user.name} (${req.user.role})`);

    res.status(201).json({
      message: 'Project created successfully',
      project_id: projectId
    });
  } catch (err) {
    console.error('Create project error:', err);
    res.status(500).json({ message: 'Server error creating project.' });
  }
};

// PUT Update project
exports.updateProject = async (req, res) => {
  const projectId = req.params.id;
  const {
    project_name,
    project_type,
    genre,
    mood_theme,
    reference_tracks,
    delivery_format,
    timeline,
    revision_rounds,
    budget,
    description,
    notes,
    status
  } = req.body;

  try {
    // Check project exists
    const existing = await query('SELECT * FROM projects WHERE project_id = ?', [projectId]);
    if (existing.length === 0) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    await query(
      `UPDATE projects SET 
        project_name = ?, project_type = ?, genre = ?, mood_theme = ?, reference_tracks = ?, 
        delivery_format = ?, timeline = ?, revision_rounds = ?, budget = ?, 
        description = ?, notes = ?, status = ?
       WHERE project_id = ?`,
      [
        project_name,
        project_type,
        genre,
        mood_theme,
        reference_tracks,
        delivery_format,
        timeline,
        revision_rounds,
        budget,
        description,
        notes,
        status,
        projectId
      ]
    );

    await logAudit(projectId, `Project details updated by ${req.user.name} (${req.user.role})`);
    res.json({ message: 'Project updated successfully' });
  } catch (err) {
    console.error('Update project error:', err);
    res.status(500).json({ message: 'Server error updating project.' });
  }
};

// PATCH Update status
exports.updateProjectStatus = async (req, res) => {
  const projectId = req.params.id;
  const { status } = req.body;
  const { role, email, name } = req.user;

  if (!status) {
    return res.status(400).json({ message: 'Status is required.' });
  }

  // Workflows statuses validation
  const allowedStatuses = [
    'New', 'Brief Received', 'In Progress', 'Composition', 
    'Recording', 'Mixing', 'Mastering', 'Client Review', 
    'Revision Requested', 'Approved', 'Delivered'
  ];
  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({ message: 'Invalid project status.' });
  }

  try {
    // Enforce role-based access for clients
    if (role === 'Client') {
      const hasAccess = await checkClientAccess(projectId, email);
      if (!hasAccess) {
        return res.status(403).json({ message: 'Access Denied.' });
      }
      // Clients can only request revisions or approve
      if (status !== 'Revision Requested' && status !== 'Approved') {
        return res.status(403).json({ message: 'Clients are only authorized to change status to "Revision Requested" or "Approved".' });
      }
    }

    const result = await query('UPDATE projects SET status = ? WHERE project_id = ?', [status, projectId]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    await logAudit(projectId, `Project status changed to "${status}" by ${name} (${role})`);
    res.json({ message: `Project status updated to ${status}` });
  } catch (err) {
    console.error('Patch status error:', err);
    res.status(500).json({ message: 'Server error changing project status.' });
  }
};

// DELETE Project
exports.deleteProject = async (req, res) => {
  const projectId = req.params.id;
  try {
    const result = await query('DELETE FROM projects WHERE project_id = ?', [projectId]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Project not found.' });
    }
    res.json({ message: 'Project deleted successfully' });
  } catch (err) {
    console.error('Delete project error:', err);
    res.status(500).json({ message: 'Server error deleting project.' });
  }
};


/* requirements Sub-resources */
exports.addRequirement = async (req, res) => {
  const projectId = req.params.id;
  const { title, description, priority, assigned_to, due_date } = req.body;

  if (!title) {
    return res.status(400).json({ message: 'Requirement title is required.' });
  }

  try {
    const result = await query(
      `INSERT INTO requirements (project_id, title, description, priority, assigned_to, due_date, status, completion_percentage) 
       VALUES (?, ?, ?, ?, ?, ?, 'Pending', 0)`,
      [projectId, title, description || null, priority || 'Medium', assigned_to || null, due_date || null]
    );

    await logAudit(projectId, `Added task requirement "${title}" (Assigned: ${assigned_to || 'None'})`);
    res.status(201).json({ message: 'Requirement added', requirement_id: result.insertId });
  } catch (err) {
    console.error('Add requirement error:', err);
    res.status(500).json({ message: 'Server error adding requirement.' });
  }
};

exports.updateRequirement = async (req, res) => {
  const { reqId } = req.params;
  const { title, description, priority, assigned_to, due_date, status, completion_percentage } = req.body;

  try {
    const requirements = await query('SELECT * FROM requirements WHERE requirement_id = ?', [reqId]);
    if (requirements.length === 0) {
      return res.status(404).json({ message: 'Requirement not found.' });
    }
    const requirement = requirements[0];

    await query(
      `UPDATE requirements SET 
        title = ?, description = ?, priority = ?, assigned_to = ?, due_date = ?, 
        status = ?, completion_percentage = ?
       WHERE requirement_id = ?`,
      [
        title || requirement.title,
        description,
        priority || requirement.priority,
        assigned_to,
        due_date,
        status || requirement.status,
        completion_percentage !== undefined ? completion_percentage : requirement.completion_percentage,
        reqId
      ]
    );

    await logAudit(requirement.project_id, `Updated requirement "${title || requirement.title}" to status "${status}" (${completion_percentage}% complete)`);
    res.json({ message: 'Requirement updated successfully' });
  } catch (err) {
    console.error('Update requirement error:', err);
    res.status(500).json({ message: 'Server error updating requirement.' });
  }
};

exports.deleteRequirement = async (req, res) => {
  const { reqId } = req.params;
  try {
    const requirements = await query('SELECT * FROM requirements WHERE requirement_id = ?', [reqId]);
    if (requirements.length === 0) {
      return res.status(404).json({ message: 'Requirement not found.' });
    }
    const reqItem = requirements[0];

    await query('DELETE FROM requirements WHERE requirement_id = ?', [reqId]);
    await logAudit(reqItem.project_id, `Deleted requirement "${reqItem.title}"`);
    res.json({ message: 'Requirement deleted successfully' });
  } catch (err) {
    console.error('Delete requirement error:', err);
    res.status(500).json({ message: 'Server error deleting requirement.' });
  }
};


/* Revisions Sub-resources */
exports.addRevision = async (req, res) => {
  const projectId = req.params.id;
  const { comments } = req.body;
  const { name, role } = req.user;

  if (!comments) {
    return res.status(400).json({ message: 'Revision comments are required.' });
  }

  const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 16);

  try {
    const result = await query(
      'INSERT INTO revisions (project_id, comments, revision_date) VALUES (?, ?, ?)',
      [projectId, comments, timestamp]
    );

    // Auto-update status to 'Revision Requested' if submitted by Client
    if (role === 'Client') {
      await query("UPDATE projects SET status = 'Revision Requested' WHERE project_id = ?", [projectId]);
      await logAudit(projectId, `Client requested revisions. Comments: "${comments.substring(0, 80)}..."`);
    } else {
      await logAudit(projectId, `Revision comments logged by ${name} (${role}): "${comments.substring(0, 80)}..."`);
    }

    res.status(201).json({ message: 'Revision logged successfully', revision_id: result.insertId });
  } catch (err) {
    console.error('Add revision error:', err);
    res.status(500).json({ message: 'Server error logging revision.' });
  }
};


/* Files Sub-resources */
exports.addFileMock = async (req, res) => {
  const projectId = req.params.id;
  const { file_name } = req.body;
  const { name, role } = req.user;

  if (!file_name) {
    return res.status(400).json({ message: 'File name is required.' });
  }

  const file_path = `/uploads/${Date.now()}_${file_name}`;
  const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 16);

  try {
    const result = await query(
      'INSERT INTO files (project_id, file_name, file_path, uploaded_at) VALUES (?, ?, ?, ?)',
      [projectId, file_name, file_path, timestamp]
    );

    await logAudit(projectId, `File "${file_name}" uploaded by ${name} (${role})`);
    res.status(201).json({ 
      message: 'File reference uploaded successfully', 
      file_id: result.insertId,
      file_name,
      file_path
    });
  } catch (err) {
    console.error('Upload file error:', err);
    res.status(500).json({ message: 'Server error uploading file reference.' });
  }
};
