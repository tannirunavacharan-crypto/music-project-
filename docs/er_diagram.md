# Entity Relationship Diagram (ERD)

This document shows the database schema design and table relationships for the Ak Bhuker Music Project Brief & Client Requirement Tracker.

```mermaid
erDiagram
    USERS {
        int id PK
        string name
        string email UNIQUE
        string password
        string role
    }
    CLIENTS {
        int client_id PK
        string company_name
        string contact_number
        string email UNIQUE
    }
    PROJECTS {
        int project_id PK
        int client_id FK
        string project_name
        string project_type
        string genre
        string mood_theme
        string reference_tracks
        string delivery_format
        string timeline
        int revision_rounds
        decimal budget
        string description
        string notes
        string status
    }
    REQUIREMENTS {
        int requirement_id PK
        int project_id FK
        string title
        string description
        string priority
        int assigned_to FK
        string due_date
        string status
        int completion_percentage
    }
    REVISIONS {
        int revision_id PK
        int project_id FK
        string comments
        string revision_date
    }
    FILES {
        int file_id PK
        int project_id FK
        string file_name
        string file_path
        string uploaded_at
    }
    AUDIT_LOGS {
        int log_id PK
        int project_id FK
        string action
        string created_at
    }

    CLIENTS ||--o{ PROJECTS : "places"
    PROJECTS ||--o{ REQUIREMENTS : "has"
    PROJECTS ||--o{ REVISIONS : "requests"
    PROJECTS ||--o{ FILES : "owns"
    PROJECTS ||--o{ AUDIT_LOGS : "logs"
    USERS ||--o{ REQUIREMENTS : "performs"
```

### Relationship Design Notes

1. **Clients and Projects (1:N)**: A client can request one or more music projects, but a project belongs to exactly one client.
2. **Projects and Requirements (1:N)**: A project is broken down into specific operational requirement milestones or tasks.
3. **Projects and Revisions (1:N)**: Revisions requested by the client are tracked history-wise against the respective project.
4. **Projects and Files (1:N)**: Demo audios, mockups, or briefs are uploaded as files linked to the project.
5. **Users and Requirements (1:N)**: A staff user (Composer, Project Manager) can be assigned to complete multiple project requirements.
6. **Projects and Audit Logs (1:N)**: Major project status changes, uploads, and modifications generate audit trail entries for tracking.
