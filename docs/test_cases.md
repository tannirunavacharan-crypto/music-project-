# Test Cases Specification

This document details the automated integration tests and manual test plans for verification of all modules.

---

## 1. Automated Integration Tests (`backend/tests/run_tests.js`)

These tests execute programmatically against an in-memory SQLite database. Run using `npm test` inside the `/backend` folder.

| Test ID | Endpoint | Description | Expected Outcome | Status |
|:---|:---|:---|:---|:---|
| **API-01** | `GET /health` | Health Check verification | Returns status `200 OK` and `{ "status": "OK" }` | Pass |
| **API-02** | `POST /api/auth/login` | Admin login request | Returns status `200 OK`, JWT token, and Admin user metadata | Pass |
| **API-03** | `GET /api/auth/me` | Verification of JWT token session | Returns status `200 OK` and logged in Admin user details | Pass |
| **API-04** | `GET /api/projects` | Fetch list of projects | Returns status `200 OK` and lists 4 default seeded projects | Pass |
| **API-05** | `POST /api/projects` | Creation of a new project brief | Returns status `201 Created` and `project_id: 5` | Pass |
| **API-06** | `PATCH /api/projects/5/status`| Transitioning project workflow status | Returns status `200 OK`, status updated to `'In Progress'` | Pass |
| **API-07** | `GET /api/dashboard/summary` | Fetch dashboard counters and audit logs | Returns status `200 OK` showing 5 total projects | Pass |
| **API-08** | `GET /api/reports/summary` | Fetch report analytics metadata | Returns status `200 OK` with status and type distributions | Pass |

---

## 2. Manual Verification Plans

### Module 1: Authentication

#### TC-AUTH-01: Admin/PM/Composer/Client Sign-In
- **Action**: Go to `/login`, click one of the quick fill buttons (e.g. Aman - Admin) and click "Access Studio Console".
- **Outcome**: Successfully logs in, stores token and user in LocalStorage, and redirects to Dashboard.

#### TC-AUTH-02: Invalid Login Attempt
- **Action**: Enter invalid email or password on the login screen, click submit.
- **Outcome**: Displays an error banner: "Invalid email or password."

#### TC-AUTH-03: Password Reset Portal
- **Action**: Click "Forgot password?" link, enter email and new password, click reset.
- **Outcome**: Displays success message. Click login, enter new password to confirm session starts.

---

### Module 2: Project Brief Entry Form

#### TC-FORM-01: Submit New Brief (Admin/PM/Client)
- **Action**: Navigate to "Add Brief", fill in fields:
  - Project Name: "Cyberpunk 2027 Soundtrack"
  - Client: Select "Nike Inc."
  - Project Type: "Brand"
  - Budget: "15000"
  - Revision Rounds: "3"
  - Timeline: "2026-09-01"
  - Reference Tracks: "Cyberpunk OST"
  - Description: "Energetic synth rock track"
- **Outcome**: Clicking submit creates the project, redirects to the list, and logs an audit action: "Project created".

#### TC-FORM-02: Create Project Validation
- **Action**: Leave "Project Name" blank and click submit.
- **Outcome**: Form blocks submit and shows validation errors on required fields.

---

### Module 3: Client Requirement Tracker

#### TC-REQ-01: Add New Task Milestone (Admin/PM Only)
- **Action**: In Project Details page, click "Add Milestone/Requirement", enter title: "Record acoustic guitars", select priority "High", click save.
- **Outcome**: Task is added to requirements list, logs audit log: "Added task requirement..."

#### TC-REQ-02: Update Task Status and Completion % (PM/Composer)
- **Action**: Click "Edit" icon next to "Record acoustic guitars" milestone, change status to "In Progress", type "60" in completion percentage, click save.
- **Outcome**: Requirement status changes to "In Progress", logs audit log: "Updated requirement... to status 'In Progress' (60% complete)"

---

### Module 4: Project Workflow

#### TC-WORK-01: Transition Project Status (PM/Admin)
- **Action**: In Project Details header, click status dropdown, change from "Brief Received" to "Composition".
- **Outcome**: Dropdown updates, header badge changes color, logs audit log: "Project status changed to 'Composition' by..."

#### TC-WORK-02: Client Approve Project
- **Action**: Log in as John Marvel (Client), navigate to "Avengers Teaser Theme" details page, click "Approve Project".
- **Outcome**: Status transitions to "Approved", locks down revision input blocks, status badge turns green.

---

### Module 5: Reports & Analytics

#### TC-REP-01: Report Data Aggregation
- **Action**: Navigate to "Reports" page.
- **Outcome**: Total contract volume correctly sums budgets of all system projects, bar chart correctly renders revision comments counts, overdue alerts render.

#### TC-REP-02: Export Database CSV
- **Action**: In Reports page, click "Export Database (CSV)" button.
- **Outcome**: Browser starts file download: `music_projects_report_<timestamp>.csv` containing correct data columns.
