# Project Documentation & User Manual

Welcome to the **Ak Bhuker Music Project Brief & Client Requirement Tracker** documentation. This web application provides a centralized solution for music production companies to track compositions, requirements, revisions, status workflows, and generate analytical reports.

---

## 1. System Overview & Technology Stack

The application uses a modern decoupled SPA client-server architecture:

```
┌──────────────────────────────────────┐
│           React Frontend (Vite)      │
│  - React Router (Routing/Layouts)    │
│  - Axios (State API Integrations)    │
│  - Chart.js (Production Analytics)   │
│  - Tailwind CSS (Deep Studio Dark)   │
└──────────────────┬───────────────────┘
                   │ HTTPS JSON REST
                   ▼
┌──────────────────────────────────────┐
│           Express.js API Node        │
│  - JWT Verification (Auth Session)   │
│  - Role Middleware (Access Guards)   │
│  - SQLite (Dev) / MySQL (Prod DB)    │
└──────────────────────────────────────┘
```

- **Frontend**: React.js with Vite, React Router, Tailwind CSS, Axios, and Chart.js.
- **Backend**: Node.js, Express.js.
- **Database**: SQL (SQLite locally / MySQL in production).

---

## 2. Complete Project Folder Structure

```
music-project/
├── backend/
│   ├── config/
│   │   └── db.js                 # Database connection config
│   ├── controllers/
│   │   ├── authController.js     # User login, session, password resets
│   │   ├── clientController.js   # Client metadata management
│   │   ├── dashboardController.js# Stats metrics aggregation
│   │   ├── projectController.js  # Project briefs and sub-resources
│   │   └── reportController.js   # CSV downloads & report analytics
│   ├── db/
│   │   └── init.js               # DDL/DML table initialization & seeding
│   ├── middleware/
│   │   └── auth.js               # JWT parser & role protection
│   ├── routes/
│   │   ├── auth.js
│   │   ├── clients.js
│   │   ├── dashboard.js
│   │   ├── projects.js
│   │   └── reports.js
│   ├── tests/
│   │   ├── run_tests.js          # In-process test suite
│   │   └── test_spawn.js         # Spawn testing tool
│   ├── package.json
│   └── server.js                 # API application entrypoint
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx        # Dashboard top header
│   │   │   ├── ProtectedRoute.jsx# Auth layout guard
│   │   │   └── Sidebar.jsx       # Left navigation links
│   │   ├── context/
│   │   │   └── AuthContext.jsx   # Global login/logout provider
│   │   ├── pages/
│   │   │   ├── Clients.jsx       # Client contact profiles list
│   │   │   ├── Dashboard.jsx     # Overview metrics widgets
│   │   │   ├── Login.jsx         # Sign-in portal
│   │   │   ├── ProjectBriefForm.jsx # Add brief input fields
│   │   │   ├── ProjectDetail.jsx # Project tabs and revisions comments
│   │   │   ├── Projects.jsx      # Searchable projects data table
│   │   │   ├── Reports.jsx       # Chart graphics and CSV exports
│   │   │   └── ResetPassword.jsx # Recovery portal
│   │   ├── services/
│   │   │   └── api.js            # Axios middleware wrapper
│   │   ├── App.jsx               # Routing layout and provider wrapping
│   │   ├── index.css             # Tailwind base & studio configurations
│   │   └── main.jsx
│   ├── tailwind.config.js
│   └── package.json
└── docs/                         # System deliverables & specifications
    ├── er_diagram.md             # Entity Relationship layout
    ├── use_case_diagram.md       # User role action flowchart
    ├── database_schema.md        # Database columns list
    ├── sql_scripts.sql           # Raw DDL & Seeding insertions
    ├── api_documentation.md      # REST endpoints description
    ├── test_cases.md             # Verifications script log
    ├── deployment_guide.md       # Production hosting instructions
    └── project_documentation.md  # System manual
```

---

## 3. User Roles & Capabilities

1. **Admin (e.g. Aman Bhuker)**:
   - Full read/write access.
   - Can create, edit, delete, and view all projects, clients, and user accounts.
   - Access to password recovery and system analytics.
2. **Project Manager (e.g. Sarah Croft)**:
   - Administrative project manager dashboard.
   - Create and manage projects, tasks (requirements), and client lists.
   - Cannot delete user accounts or run database resets.
3. **Music Composer/Producer (e.g. Devon Shore)**:
   - Production workspace.
   - Can view assigned projects, add files/mockup tracks, and update task status/completion %.
   - Cannot create projects or modify financial budgets.
4. **Client (e.g. John Marvel)**:
   - Collaboration portal.
   - Can view own projects, submit briefs directly, request revision logs, and download/approve final tracks.
   - Cannot access financial summaries of other clients or assign tasks to staff.

---

## 4. User Manual

### Step 1: Login Portal
1. Open the application.
2. Click one of the **Quick Fill** buttons (Aman, Sarah, Devon, or John) to instantly fill credentials.
3. Click **Access Studio Console** to enter.

### Step 2: Navigate Dashboard
1. The **Dashboard** aggregates statistics: Total, Active, Completed projects, and Pending Revisions.
2. View **Upcoming Deadlines** and the **Recent Activity** audit log.

### Step 3: View and Search Projects
1. Navigate to **Projects**.
2. Use the search bar to filter by name, genre, or mood.
3. Sort the table by clicking column headers.
4. Click the **View** icon next to any project to open detailed tabs.

### Step 4: Add a Brief
1. Navigate to **Add Brief**.
2. Complete the details (Project Name, Client, Mood, Timeline, Budget, etc.).
3. Click **Create Project Brief** to save.

### Step 5: Collaboration (Milestones, Revisions, Uploads)
1. Open a project detail page.
2. Click **Milestones** tab to assign tasks to Composers.
3. Click **Uploads** to save mockup file paths.
4. Click **Revisions** tab to write change comments. If logged in as a Client, typing revision feedback automatically moves the project status to "Revision Requested".
5. Click **Approve Project** to complete the workflow.

### Step 6: Reports & Analytics
1. Navigate to **Reports**.
2. Analyze status distribution pie charts, revision charts, and financial volumes.
3. Click **Export Database (CSV)** to download a spreadsheet report.
