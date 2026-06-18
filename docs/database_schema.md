# Database Schema Specification

This document details the database schema for both the local SQLite database and the production MySQL database.

---

## 1. Table Definitions

### Table: `users`
Stores system accounts for Admin, Project Manager, Composer, and Client roles.

| Column | Type (MySQL) | Type (SQLite) | Nullable | Key | Extra / Constraint |
|:---|:---|:---|:---:|:---:|:---|
| `id` | `INT` | `INTEGER` | No | PK | Auto-increment |
| `name` | `VARCHAR(255)` | `VARCHAR(255)` | No | | User full name |
| `email` | `VARCHAR(255)` | `VARCHAR(255)` | No | UNIQUE | Used for login |
| `password` | `VARCHAR(255)` | `VARCHAR(255)` | No | | Bcrypt hashed password |
| `role` | `VARCHAR(50)` | `VARCHAR(50)` | No | | Admin / Project Manager / Music Composer/Producer / Client |

---

### Table: `clients`
Stores client company identifiers and contact details.

| Column | Type (MySQL) | Type (SQLite) | Nullable | Key | Extra / Constraint |
|:---|:---|:---|:---:|:---:|:---|
| `client_id` | `INT` | `INTEGER` | No | PK | Auto-increment |
| `company_name` | `VARCHAR(255)` | `VARCHAR(255)` | No | | Client company title |
| `contact_number`| `VARCHAR(50)` | `VARCHAR(50)` | Yes | | Phone contact |
| `email` | `VARCHAR(255)` | `VARCHAR(255)` | No | UNIQUE | Client primary email |

---

### Table: `projects`
Tracks client briefs, music genre definitions, moods, budgets, and workflow stages.

| Column | Type (MySQL) | Type (SQLite) | Nullable | Key | Default / Extra |
|:---|:---|:---|:---:|:---:|:---|
| `project_id` | `INT` | `INTEGER` | No | PK | Auto-increment |
| `client_id` | `INT` | `INTEGER` | No | FK | Reference `clients(client_id)` ON DELETE CASCADE |
| `project_name` | `VARCHAR(255)` | `VARCHAR(255)` | No | | Name of the track or project |
| `project_type` | `VARCHAR(50)` | `VARCHAR(50)` | No | | Film / Brand / Event |
| `genre` | `VARCHAR(100)` | `VARCHAR(100)` | Yes | | Orchestral, Synthwave, Rock, etc. |
| `mood_theme` | `VARCHAR(255)` | `VARCHAR(255)` | Yes | | Ambient, Scary, Heroic, etc. |
| `reference_tracks`| `TEXT` | `TEXT` | Yes | | Reference links or artist examples |
| `delivery_format`| `VARCHAR(100)` | `VARCHAR(100)` | Yes | | WAV 24-bit 48kHz, MP3, etc. |
| `timeline` | `VARCHAR(100)` | `VARCHAR(100)` | Yes | | Due date string (YYYY-MM-DD) |
| `revision_rounds`| `INT` | `INTEGER` | No | | Default: 3 rounds |
| `budget` | `DECIMAL(10,2)`| `DECIMAL(10,2)`| No | | Default: `0.00` |
| `description` | `TEXT` | `TEXT` | Yes | | Project overview brief |
| `notes` | `TEXT` | `TEXT` | Yes | | Special composer annotations |
| `status` | `VARCHAR(50)` | `VARCHAR(50)` | No | | Default: `'New'`. Options: New, Brief Received, In Progress, Composition, Recording, Mixing, Mastering, Client Review, Revision Requested, Approved, Delivered |

---

### Table: `requirements`
Client requirement checklists and internal tasks.

| Column | Type (MySQL) | Type (SQLite) | Nullable | Key | Default / Extra |
|:---|:---|:---|:---:|:---:|:---|
| `requirement_id`| `INT` | `INTEGER` | No | PK | Auto-increment |
| `project_id` | `INT` | `INTEGER` | No | FK | Reference `projects(project_id)` ON DELETE CASCADE |
| `title` | `VARCHAR(255)` | `VARCHAR(255)` | No | | Task/Milestone title |
| `description` | `TEXT` | `TEXT` | Yes | | Details of the requirement |
| `priority` | `VARCHAR(50)` | `VARCHAR(50)` | No | | Default: `'Medium'`. (Critical, High, Medium, Low) |
| `assigned_to` | `INT` | `INTEGER` | Yes | FK | Reference `users(id)` ON DELETE SET NULL |
| `due_date` | `VARCHAR(50)` | `VARCHAR(50)` | Yes | | Task due date |
| `status` | `VARCHAR(50)` | `VARCHAR(50)` | No | | Default: `'Pending'`. (Pending, In Progress, Completed) |
| `completion_percentage` | `INT` | `INTEGER` | No | | Default: `0` |

---

### Table: `revisions`
Tracks revision comment threads and change requests.

| Column | Type (MySQL) | Type (SQLite) | Nullable | Key | Extra / Constraint |
|:---|:---|:---|:---:|:---:|:---|
| `revision_id` | `INT` | `INTEGER` | No | PK | Auto-increment |
| `project_id` | `INT` | `INTEGER` | No | FK | Reference `projects(project_id)` ON DELETE CASCADE |
| `comments` | `TEXT` | `TEXT` | No | | Detailed revision text |
| `revision_date` | `VARCHAR(50)` | `VARCHAR(50)` | No | | Timestamp (YYYY-MM-DD HH:MM) |

---

### Table: `files`
Catalog of uploaded audio files, sheets, or PDF briefs.

| Column | Type (MySQL) | Type (SQLite) | Nullable | Key | Extra / Constraint |
|:---|:---|:---|:---:|:---:|:---|
| `file_id` | `INT` | `INTEGER` | No | PK | Auto-increment |
| `project_id` | `INT` | `INTEGER` | No | FK | Reference `projects(project_id)` ON DELETE CASCADE |
| `file_name` | `VARCHAR(255)` | `VARCHAR(255)` | No | | Saved filename |
| `file_path` | `VARCHAR(255)` | `VARCHAR(255)` | No | | URL / File system path |
| `uploaded_at` | `VARCHAR(50)` | `VARCHAR(50)` | No | | Upload timestamp |

---

### Table: `audit_logs`
Activity tracker monitoring system changes.

| Column | Type (MySQL) | Type (SQLite) | Nullable | Key | Extra / Constraint |
|:---|:---|:---|:---:|:---:|:---|
| `log_id` | `INT` | `INTEGER` | No | PK | Auto-increment |
| `project_id` | `INT` | `INTEGER` | Yes | FK | Reference `projects(project_id)` ON DELETE SET NULL |
| `action` | `VARCHAR(255)` | `VARCHAR(255)` | No | | Description of log action |
| `created_at` | `VARCHAR(50)` | `VARCHAR(50)` | No | | Log timestamp |
