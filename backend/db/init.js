const { query, exec, useMySQL } = require('../config/db');
const bcrypt = require('bcryptjs');

async function initializeDatabase() {
  console.log('Starting database initialization...');

  // Enable foreign keys for SQLite
  if (!useMySQL) {
    try {
      await exec('PRAGMA foreign_keys = ON;');
      console.log('SQLite: Foreign key constraints enabled.');
    } catch (err) {
      console.error('SQLite: Error enabling foreign keys:', err);
    }
  }

  // Define Table DDL statements
  const tables = {
    users: useMySQL 
      ? `CREATE TABLE IF NOT EXISTS users (
          id INT AUTO_INCREMENT PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          email VARCHAR(255) UNIQUE NOT NULL,
          password VARCHAR(255) NOT NULL,
          role VARCHAR(50) NOT NULL
        )`
      : `CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name VARCHAR(255) NOT NULL,
          email VARCHAR(255) UNIQUE NOT NULL,
          password VARCHAR(255) NOT NULL,
          role VARCHAR(50) NOT NULL
        )`,

    clients: useMySQL
      ? `CREATE TABLE IF NOT EXISTS clients (
          client_id INT AUTO_INCREMENT PRIMARY KEY,
          company_name VARCHAR(255) NOT NULL,
          contact_number VARCHAR(50),
          email VARCHAR(255) UNIQUE NOT NULL
        )`
      : `CREATE TABLE IF NOT EXISTS clients (
          client_id INTEGER PRIMARY KEY AUTOINCREMENT,
          company_name VARCHAR(255) NOT NULL,
          contact_number VARCHAR(50),
          email VARCHAR(255) UNIQUE NOT NULL
        )`,

    projects: useMySQL
      ? `CREATE TABLE IF NOT EXISTS projects (
          project_id INT AUTO_INCREMENT PRIMARY KEY,
          client_id INT NOT NULL,
          project_name VARCHAR(255) NOT NULL,
          project_type VARCHAR(50) NOT NULL,
          genre VARCHAR(100),
          mood_theme VARCHAR(255),
          reference_tracks TEXT,
          delivery_format VARCHAR(100),
          timeline VARCHAR(100),
          revision_rounds INT DEFAULT 3,
          budget DECIMAL(10, 2) DEFAULT 0.00,
          description TEXT,
          notes TEXT,
          status VARCHAR(50) DEFAULT 'New',
          FOREIGN KEY (client_id) REFERENCES clients(client_id) ON DELETE CASCADE
        )`
      : `CREATE TABLE IF NOT EXISTS projects (
          project_id INTEGER PRIMARY KEY AUTOINCREMENT,
          client_id INTEGER NOT NULL,
          project_name VARCHAR(255) NOT NULL,
          project_type VARCHAR(50) NOT NULL,
          genre VARCHAR(100),
          mood_theme VARCHAR(255),
          reference_tracks TEXT,
          delivery_format VARCHAR(100),
          timeline VARCHAR(100),
          revision_rounds INTEGER DEFAULT 3,
          budget DECIMAL(10, 2) DEFAULT 0.00,
          description TEXT,
          notes TEXT,
          status VARCHAR(50) DEFAULT 'New',
          FOREIGN KEY (client_id) REFERENCES clients(client_id) ON DELETE CASCADE
        )`,

    requirements: useMySQL
      ? `CREATE TABLE IF NOT EXISTS requirements (
          requirement_id INT AUTO_INCREMENT PRIMARY KEY,
          project_id INT NOT NULL,
          title VARCHAR(255) NOT NULL,
          description TEXT,
          priority VARCHAR(50) DEFAULT 'Medium',
          assigned_to INT,
          due_date VARCHAR(50),
          status VARCHAR(50) DEFAULT 'Pending',
          completion_percentage INT DEFAULT 0,
          FOREIGN KEY (project_id) REFERENCES projects(project_id) ON DELETE CASCADE,
          FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL
        )`
      : `CREATE TABLE IF NOT EXISTS requirements (
          requirement_id INTEGER PRIMARY KEY AUTOINCREMENT,
          project_id INTEGER NOT NULL,
          title VARCHAR(255) NOT NULL,
          description TEXT,
          priority VARCHAR(50) DEFAULT 'Medium',
          assigned_to INTEGER,
          due_date VARCHAR(50),
          status VARCHAR(50) DEFAULT 'Pending',
          completion_percentage INTEGER DEFAULT 0,
          FOREIGN KEY (project_id) REFERENCES projects(project_id) ON DELETE CASCADE,
          FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL
        )`,

    revisions: useMySQL
      ? `CREATE TABLE IF NOT EXISTS revisions (
          revision_id INT AUTO_INCREMENT PRIMARY KEY,
          project_id INT NOT NULL,
          comments TEXT NOT NULL,
          revision_date VARCHAR(50) NOT NULL,
          FOREIGN KEY (project_id) REFERENCES projects(project_id) ON DELETE CASCADE
        )`
      : `CREATE TABLE IF NOT EXISTS revisions (
          revision_id INTEGER PRIMARY KEY AUTOINCREMENT,
          project_id INTEGER NOT NULL,
          comments TEXT NOT NULL,
          revision_date VARCHAR(50) NOT NULL,
          FOREIGN KEY (project_id) REFERENCES projects(project_id) ON DELETE CASCADE
        )`,

    files: useMySQL
      ? `CREATE TABLE IF NOT EXISTS files (
          file_id INT AUTO_INCREMENT PRIMARY KEY,
          project_id INT NOT NULL,
          file_name VARCHAR(255) NOT NULL,
          file_path VARCHAR(255) NOT NULL,
          uploaded_at VARCHAR(50) NOT NULL,
          FOREIGN KEY (project_id) REFERENCES projects(project_id) ON DELETE CASCADE
        )`
      : `CREATE TABLE IF NOT EXISTS files (
          file_id INTEGER PRIMARY KEY AUTOINCREMENT,
          project_id INTEGER NOT NULL,
          file_name VARCHAR(255) NOT NULL,
          file_path VARCHAR(255) NOT NULL,
          uploaded_at VARCHAR(50) NOT NULL,
          FOREIGN KEY (project_id) REFERENCES projects(project_id) ON DELETE CASCADE
        )`,

    audit_logs: useMySQL
      ? `CREATE TABLE IF NOT EXISTS audit_logs (
          log_id INT AUTO_INCREMENT PRIMARY KEY,
          project_id INT,
          action VARCHAR(255) NOT NULL,
          created_at VARCHAR(50) NOT NULL,
          FOREIGN KEY (project_id) REFERENCES projects(project_id) ON DELETE SET NULL
        )`
      : `CREATE TABLE IF NOT EXISTS audit_logs (
          log_id INTEGER PRIMARY KEY AUTOINCREMENT,
          project_id INTEGER,
          action VARCHAR(255) NOT NULL,
          created_at VARCHAR(50) NOT NULL,
          FOREIGN KEY (project_id) REFERENCES projects(project_id) ON DELETE SET NULL
        )`
  };

  // Create tables in order
  for (const [name, ddl] of Object.entries(tables)) {
    try {
      await exec(ddl);
      console.log(`Database Init: Table '${name}' verified/created.`);
    } catch (err) {
      console.error(`Database Init: Error creating table '${name}':`, err);
      process.exit(1);
    }
  }

  // Seed Users
  try {
    const userRows = await query('SELECT count(*) as count FROM users');
    const userCount = userRows[0].count;
    if (userCount === 0) {
      console.log('Seeding default users...');
      const salt = bcrypt.genSaltSync(10);
      const adminPass = bcrypt.hashSync('admin123', salt);
      const pmPass = bcrypt.hashSync('pm123', salt);
      const composerPass = bcrypt.hashSync('composer123', salt);
      const clientPass = bcrypt.hashSync('client123', salt);

      await query('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)', 
        ['Aman Bhuker', 'admin@akbhuker.com', adminPass, 'Admin']);
      await query('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)', 
        ['Sarah Croft', 'pm@akbhuker.com', pmPass, 'Project Manager']);
      await query('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)', 
        ['Devon Shore', 'composer@akbhuker.com', composerPass, 'Music Composer/Producer']);
      await query('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)', 
        ['John Marvel', 'client@marvel.com', clientPass, 'Client']);
      await query('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
        ['Alice Nike', 'alice@nike.com', clientPass, 'Client']);
      console.log('Users seeded successfully!');
    }
  } catch (err) {
    console.error('Database Init: Error seeding users:', err);
  }

  // Seed Clients
  try {
    const clientRows = await query('SELECT count(*) as count FROM clients');
    const clientCount = clientRows[0].count;
    if (clientCount === 0) {
      console.log('Seeding default clients...');
      await query('INSERT INTO clients (company_name, contact_number, email) VALUES (?, ?, ?)',
        ['Marvel Studios', '+1-555-0199', 'client@marvel.com']);
      await query('INSERT INTO clients (company_name, contact_number, email) VALUES (?, ?, ?)',
        ['Nike Inc.', '+1-555-0144', 'alice@nike.com']);
      await query('INSERT INTO clients (company_name, contact_number, email) VALUES (?, ?, ?)',
        ['Universal Pictures', '+1-555-0177', 'licensing@universal.com']);
      console.log('Clients seeded successfully!');
    }
  } catch (err) {
    console.error('Database Init: Error seeding clients:', err);
  }

  // Seed Projects
  try {
    const projectRows = await query('SELECT count(*) as count FROM projects');
    const projectCount = projectRows[0].count;
    if (projectCount === 0) {
      console.log('Seeding default projects...');
      
      // Project 1 (In Progress Film Theme for Marvel)
      const p1 = await query(
        `INSERT INTO projects (client_id, project_name, project_type, genre, mood_theme, reference_tracks, delivery_format, timeline, revision_rounds, budget, description, notes, status) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          1, 
          'Avengers: Echoes of Eternity (Teaser Theme)', 
          'Film', 
          'Orchestral / Cinematic', 
          'Epic, Heroic, Mysterious, Dark', 
          'Hans Zimmer - Interstellar, Alan Silvestri - Avengers Theme',
          'WAV 24-bit 48kHz, Stereo & 5.1 Surround',
          '2026-07-25',
          3,
          25000.00,
          'A high-impact cinematic score for the upcoming movie teaser. Needs to blend futuristic synthesizer elements with a grand 80-piece orchestral arrangement.',
          'Avoid high-pitched brass in the second act. The client requested a solo cello hook in the intro.',
          'In Progress'
        ]
      );
      const p1Id = p1.insertId;

      // Project 2 (New Brand Theme for Nike)
      const p2 = await query(
        `INSERT INTO projects (client_id, project_name, project_type, genre, mood_theme, reference_tracks, delivery_format, timeline, revision_rounds, budget, description, notes, status) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          2, 
          'Nike Air Max 2026: Speed of Light', 
          'Brand', 
          'Electronic / Synthwave', 
          'Energetic, Fast-paced, Inspiring', 
          'Daft Punk - Tron Legacy, Kavinsky - Nightcall',
          'WAV 16-bit 44.1kHz, MP3 320kbps',
          '2026-06-30',
          2,
          12000.00,
          'Ad campaign soundtrack representing speed and lightness. Heavy analog synth bassline and crisp drum machines.',
          'Maximum length must be exactly 60 seconds. Need high frequency riser at 45s.',
          'New'
        ]
      );
      const p2Id = p2.insertId;

      // Project 3 (Completed Event theme for Universal)
      const p3 = await query(
        `INSERT INTO projects (client_id, project_name, project_type, genre, mood_theme, reference_tracks, delivery_format, timeline, revision_rounds, budget, description, notes, status) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          3, 
          'Universal Studio Tour Intro (Halloween Horror Nights)', 
          'Event', 
          'Industrial / Orchestral Hybrid', 
          'Scary, Intense, Haunting, Heavy', 
          'Charlie Clouser - Saw Theme, Nine Inch Nails - Ghosts',
          'WAV 24-bit 96kHz Stereo',
          '2026-05-15',
          4,
          18000.00,
          'Intro audio soundscape for the queue line and tram entrance of Halloween Horror Nights 2026.',
          'Completed and signed off by Creative Director.',
          'Delivered'
        ]
      );
      const p3Id = p3.insertId;

      // Project 4 (Client Review Project)
      const p4 = await query(
        `INSERT INTO projects (client_id, project_name, project_type, genre, mood_theme, reference_tracks, delivery_format, timeline, revision_rounds, budget, description, notes, status) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          1, 
          'Secret Invasion - End Credits Theme', 
          'Film', 
          'Ambient / Orchestral', 
          'Suspenseful, Cold, Minimalist, Espionage', 
          'Max Richter - Taboo, Trent Reznor - Gone Girl',
          'WAV 24-bit 48kHz Stereo',
          '2026-07-05',
          3,
          15000.00,
          'Ambient, slow-burning tension theme with violin ostinatos and sub-bass drones for end credits scene.',
          'Awaiting client sign-off on V2 mix.',
          'Client Review'
        ]
      );
      const p4Id = p4.insertId;

      // Seed Requirements
      console.log('Seeding requirements...');
      // Project 1 Requirements
      await query(
        `INSERT INTO requirements (project_id, title, description, priority, assigned_to, due_date, status, completion_percentage) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [p1Id, 'Compose thematic melody hook', 'Write the central 4-bar melodic motif that will represent the main hero character.', 'Critical', 3, '2026-06-20', 'Completed', 100]
      );
      await query(
        `INSERT INTO requirements (project_id, title, description, priority, assigned_to, due_date, status, completion_percentage) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [p1Id, 'Orchestral arrangement mockup', 'Arrange the midi mockup using orchestral libraries (strings, brass, woodwinds).', 'High', 3, '2026-06-28', 'In Progress', 45]
      );
      await query(
        `INSERT INTO requirements (project_id, title, description, priority, assigned_to, due_date, status, completion_percentage) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [p1Id, 'Live cello recording session', 'Record solo cello passages at local studio for emotional warmth and detail.', 'Medium', 3, '2026-07-02', 'Pending', 0]
      );

      // Project 2 Requirements
      await query(
        `INSERT INTO requirements (project_id, title, description, priority, assigned_to, due_date, status, completion_percentage) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [p2Id, 'Sound Design & Synth presets', 'Select and tweak analog synth presets (Korg MS-20 & Prophet 6) for main hook.', 'High', 3, '2026-06-18', 'Pending', 10]
      );

      // Seed Revisions
      console.log('Seeding revisions...');
      await query(
        `INSERT INTO revisions (project_id, comments, revision_date) 
         VALUES (?, ?, ?)`,
        [p1Id, 'The introduction feels perfect, but the drums need more low-end punch in the trailer drop.', '2026-06-12 14:30']
      );
      await query(
        `INSERT INTO revisions (project_id, comments, revision_date) 
         VALUES (?, ?, ?)`,
        [p4Id, 'V1 was too fast. The client requested slowing down the BPM from 110 to 90 for a more suspenseful effect.', '2026-06-10 11:15']
      );

      // Seed Files
      console.log('Seeding files...');
      await query(
        `INSERT INTO files (project_id, file_name, file_path, uploaded_at) 
         VALUES (?, ?, ?, ?)`,
        [p1Id, 'Avengers_Theme_V1_Mockup.wav', '/uploads/Avengers_Theme_V1_Mockup.wav', '2026-06-12 14:00']
      );
      await query(
        `INSERT INTO files (project_id, file_name, file_path, uploaded_at) 
         VALUES (?, ?, ?, ?)`,
        [p4Id, 'Secret_Invasion_EndCredits_V2_BPM90.wav', '/uploads/Secret_Invasion_EndCredits_V2_BPM90.wav', '2026-06-14 17:45']
      );

      // Seed Audit Logs
      console.log('Seeding audit logs...');
      await query(`INSERT INTO audit_logs (project_id, action, created_at) VALUES (?, ?, ?)`, [p1Id, 'Project created by Project Manager Sarah Croft', '2026-06-10 09:30']);
      await query(`INSERT INTO audit_logs (project_id, action, created_at) VALUES (?, ?, ?)`, [p1Id, 'Requirements added by Project Manager Sarah Croft', '2026-06-10 10:00']);
      await query(`INSERT INTO audit_logs (project_id, action, created_at) VALUES (?, ?, ?)`, [p1Id, 'V1 Mockup uploaded by Composer Devon Shore', '2026-06-12 14:00']);
      await query(`INSERT INTO audit_logs (project_id, action, created_at) VALUES (?, ?, ?)`, [p1Id, 'Revision requested by Client John Marvel: "The introduction feels perfect..."', '2026-06-12 14:30']);
      await query(`INSERT INTO audit_logs (project_id, action, created_at) VALUES (?, ?, ?)`, [p2Id, 'Project created by Project Manager Sarah Croft', '2026-06-14 11:00']);
      await query(`INSERT INTO audit_logs (project_id, action, created_at) VALUES (?, ?, ?)`, [p4Id, 'Project created by Project Manager Sarah Croft', '2026-06-08 15:30']);
      await query(`INSERT INTO audit_logs (project_id, action, created_at) VALUES (?, ?, ?)`, [p4Id, 'Revision V1 requested by John Marvel', '2026-06-10 11:15']);
      await query(`INSERT INTO audit_logs (project_id, action, created_at) VALUES (?, ?, ?)`, [p4Id, 'V2 Mockup uploaded by Composer Devon Shore', '2026-06-14 17:45']);
      await query(`INSERT INTO audit_logs (project_id, action, created_at) VALUES (?, ?, ?)`, [p4Id, 'Project status updated to Client Review by Project Manager Sarah Croft', '2026-06-14 18:00']);

      console.log('Projects and details seeded successfully!');
    }
  } catch (err) {
    console.error('Database Init: Error seeding projects:', err);
  }

  console.log('Database initialization completed.');
}

if (require.main === module) {
  initializeDatabase()
    .then(() => {
      console.log('DB init finished successfully!');
      process.exit(0);
    })
    .catch((err) => {
      console.error('DB init failed:', err);
      process.exit(1);
    });
}

module.exports = initializeDatabase;
