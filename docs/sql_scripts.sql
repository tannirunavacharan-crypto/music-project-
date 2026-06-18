-- ==========================================
-- Ak Bhuker Studio Music Tracker DDL Statements
-- Target database: MySQL / SQLite compatible
-- ==========================================

-- 1. Create Users Table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL
);

-- 2. Create Clients Table
CREATE TABLE IF NOT EXISTS clients (
    client_id INT AUTO_INCREMENT PRIMARY KEY,
    company_name VARCHAR(255) NOT NULL,
    contact_number VARCHAR(50),
    email VARCHAR(255) UNIQUE NOT NULL
);

-- 3. Create Projects Table
CREATE TABLE IF NOT EXISTS projects (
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
);

-- 4. Create Requirements Table
CREATE TABLE IF NOT EXISTS requirements (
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
);

-- 5. Create Revisions Table
CREATE TABLE IF NOT EXISTS revisions (
    revision_id INT AUTO_INCREMENT PRIMARY KEY,
    project_id INT NOT NULL,
    comments TEXT NOT NULL,
    revision_date VARCHAR(50) NOT NULL,
    FOREIGN KEY (project_id) REFERENCES projects(project_id) ON DELETE CASCADE
);

-- 6. Create Files Table
CREATE TABLE IF NOT EXISTS files (
    file_id INT AUTO_INCREMENT PRIMARY KEY,
    project_id INT NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(255) NOT NULL,
    uploaded_at VARCHAR(50) NOT NULL,
    FOREIGN KEY (project_id) REFERENCES projects(project_id) ON DELETE CASCADE
);

-- 7. Create Audit Logs Table
CREATE TABLE IF NOT EXISTS audit_logs (
    log_id INT AUTO_INCREMENT PRIMARY KEY,
    project_id INT,
    action VARCHAR(255) NOT NULL,
    created_at VARCHAR(50) NOT NULL,
    FOREIGN KEY (project_id) REFERENCES projects(project_id) ON DELETE SET NULL
);


-- ==========================================
-- DML - Seeding Default Studio Data
-- ==========================================

-- Seed Users (Bcrypt passwords for admin123, pm123, composer123, client123 respectively)
INSERT INTO users (name, email, password, role) VALUES 
('Aman Bhuker', 'admin@akbhuker.com', '$2a$10$tMhO21Tte6tA5nK/hQ4BKe8yC91QzH25U8oW2qF4813.P2a50a1K2', 'Admin'),
('Sarah Croft', 'pm@akbhuker.com', '$2a$10$WdZ5P7g2Y.Z4L6Yj.Uv1peqP3C7bZ25V5oW8qF4922.P2a50b2K3', 'Project Manager'),
('Devon Shore', 'composer@akbhuker.com', '$2a$10$ZfK6Q8h3Z.A5L7Yk.Vw2qeqQ4C8cZ26W6oW9qF5023.P2a50c3K4', 'Music Composer/Producer'),
('John Marvel', 'client@marvel.com', '$2a$10$YgJ5P6f1X.Y3L5Xi.Tu0peoO2C6aZ24U4oW7qF4721.P2a50a1J2', 'Client'),
('Alice Nike', 'alice@nike.com', '$2a$10$YgJ5P6f1X.Y3L5Xi.Tu0peoO2C6aZ24U4oW7qF4721.P2a50a1J2', 'Client');

-- Seed Clients
INSERT INTO clients (company_name, contact_number, email) VALUES 
('Marvel Studios', '+1-555-0199', 'client@marvel.com'),
('Nike Inc.', '+1-555-0144', 'alice@nike.com'),
('Universal Pictures', '+1-555-0177', 'licensing@universal.com');

-- Seed Projects
INSERT INTO projects (client_id, project_name, project_type, genre, mood_theme, reference_tracks, delivery_format, timeline, revision_rounds, budget, description, notes, status) VALUES
(1, 'Avengers: Echoes of Eternity (Teaser Theme)', 'Film', 'Orchestral / Cinematic', 'Epic, Heroic, Mysterious, Dark', 'Hans Zimmer - Interstellar, Alan Silvestri - Avengers Theme', 'WAV 24-bit 48kHz, Stereo & 5.1 Surround', '2026-07-25', 3, 25000.00, 'A high-impact score for the teaser trailer. Blends orchestral elements with futuristic synths.', 'Avoid high-pitched brass in the trailer drop.', 'In Progress'),
(2, 'Nike Air Max 2026: Speed of Light', 'Brand', 'Electronic / Synthwave', 'Energetic, Fast-paced, Inspiring', 'Daft Punk - Tron Legacy, Kavinsky - Nightcall', 'WAV 16-bit 44.1kHz, MP3 320kbps', '2026-06-30', 2, 12000.00, 'Soundtrack representing speed and lightness. Heavy analog synth bassline and crisp drum machines.', 'Maximum length exactly 60 seconds.', 'New'),
(3, 'Universal Studio Tour Intro (Horror Nights)', 'Event', 'Industrial / Orchestral Hybrid', 'Scary, Intense, Haunting, Heavy', 'Charlie Clouser - Saw Theme, Nine Inch Nails - Ghosts', 'WAV 24-bit 96kHz Stereo', '2026-05-15', 4, 18000.00, 'Soundscape for tram queue entrance of HHN 2026.', 'Completed and signed off by Creative Director.', 'Delivered'),
(1, 'Secret Invasion - End Credits Theme', 'Film', 'Ambient / Orchestral', 'Suspenseful, Cold, Minimalist, Espionage', 'Max Richter - Taboo, Trent Reznor - Gone Girl', 'WAV 24-bit 48kHz Stereo', '2026-07-05', 3, 15000.00, 'Ambient slow-burn credits theme with violin ostinatos.', 'Awaiting client sign-off on V2 mix.', 'Client Review');

-- Seed Requirements
INSERT INTO requirements (project_id, title, description, priority, assigned_to, due_date, status, completion_percentage) VALUES 
(1, 'Compose thematic melody hook', 'Write the central 4-bar melodic motif representing the main character.', 'Critical', 3, '2026-06-20', 'Completed', 100),
(1, 'Orchestral arrangement mockup', 'Arrange MIDI mockup using sample libraries.', 'High', 3, '2026-06-28', 'In Progress', 45),
(1, 'Live cello recording session', 'Record solo cello passages at local studio.', 'Medium', 3, '2026-07-02', 'Pending', 0),
(2, 'Sound Design & Synth presets', 'Tweak analog synth presets for main hook.', 'High', 3, '2026-06-18', 'Pending', 10);

-- Seed Revisions
INSERT INTO revisions (project_id, comments, revision_date) VALUES 
(1, 'The introduction is perfect, but drums need more low-end punch in trailer drop.', '2026-06-12 14:30'),
(4, 'V1 too fast. Client requested slowing down the BPM from 110 to 90.', '2026-06-10 11:15');

-- Seed Files
INSERT INTO files (project_id, file_name, file_path, uploaded_at) VALUES 
(1, 'Avengers_Theme_V1_Mockup.wav', '/uploads/Avengers_Theme_V1_Mockup.wav', '2026-06-12 14:00'),
(4, 'Secret_Invasion_EndCredits_V2_BPM90.wav', '/uploads/Secret_Invasion_EndCredits_V2_BPM90.wav', '2026-06-14 17:45');

-- Seed Audit Logs
INSERT INTO audit_logs (project_id, action, created_at) VALUES 
(1, 'Project created by PM Sarah Croft', '2026-06-10 09:30'),
(1, 'Mockup V1 uploaded by Composer Devon Shore', '2026-06-12 14:00'),
(4, 'Status updated to Client Review by PM Sarah Croft', '2026-06-14 18:00');
