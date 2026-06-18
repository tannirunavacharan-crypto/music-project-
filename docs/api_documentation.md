# REST API Documentation

This document describes the API endpoints exposed by the Ak Bhuker Studio Music Project Brief & Client Requirement Tracker backend.

---

## Base Configuration

All API endpoints are prefixed with:
`http://<server-domain>/api`

### Global Authentication Header

Protected endpoints require a JWT bearer token passed in the `Authorization` header:
`Authorization: Bearer <your_jwt_token>`

---

## 1. Authentication Module (`/api/auth`)

### POST `/auth/login`
Logs in a user.

- **Request Body**:
  ```json
  {
    "email": "admin@akbhuker.com",
    "password": "admin123"
  }
  ```
- **Responses**:
  - `200 OK`:
    ```json
    {
      "message": "Login successful",
      "token": "eyJhbGciOi...",
      "user": {
        "id": 1,
        "name": "Aman Bhuker",
        "email": "admin@akbhuker.com",
        "role": "Admin"
      }
    }
    ```
  - `401 Unauthorized`: `{"message": "Invalid email or password."}`

### GET `/auth/me`
Gets current logged in user details based on active token.

- **Headers**: `Authorization: Bearer <token>`
- **Responses**:
  - `200 OK`:
    ```json
    {
      "user": {
        "id": 1,
        "name": "Aman Bhuker",
        "email": "admin@akbhuker.com",
        "role": "Admin"
      }
    }
    ```
  - `401 Unauthorized`: Token missing or invalid.

### POST `/auth/reset-password`
Resets a user's password.

- **Request Body**:
  ```json
  {
    "email": "admin@akbhuker.com",
    "newPassword": "newSecretPassword123"
  }
  ```
- **Responses**:
  - `200 OK`: `{"message": "Password reset successful. You can now log in with your new password."}`
  - `404 Not Found`: `{"message": "User with this email does not exist."}`

---

## 2. Project Module (`/api/projects`)

### GET `/projects`
Lists all projects with filtering, pagination, and sorting options.

- **Query Parameters**:
  - `search` (string): Filters projects by name, genre, or mood.
  - `status` (string): Filter by status (e.g. `'In Progress'`).
  - `type` (string): Filter by type (`'Film'`, `'Brand'`, or `'Event'`).
  - `sortBy` (string): Field to sort by. Options: `project_id`, `project_name`, `project_type`, `timeline`, `status`, `budget`. Default: `project_id`.
  - `sortOrder` (string): `ASC` or `DESC`. Default: `DESC`.
  - `page` (number): Page number. Default: `1`.
  - `limit` (number): Items per page. Default: `100`.
- **Responses**:
  - `200 OK`:
    ```json
    {
      "projects": [
        {
          "project_id": 1,
          "client_id": 1,
          "project_name": "Avengers Theme Mockup",
          "project_type": "Film",
          "status": "In Progress",
          "budget": 25000,
          "timeline": "2026-07-25",
          "company_name": "Marvel Studios",
          "client_email": "client@marvel.com"
        }
      ],
      "pagination": {
        "total": 5,
        "page": 1,
        "limit": 100,
        "pages": 1
      }
    }
    ```

### GET `/projects/:id`
Retrieves a project's full parameters and its associated sub-resources.

- **Responses**:
  - `200 OK`:
    ```json
    {
      "project": { "project_id": 1, "project_name": "...", "status": "..." },
      "requirements": [ ... ],
      "revisions": [ ... ],
      "files": [ ... ],
      "auditLogs": [ ... ]
    }
    ```
  - `404 Not Found`: `{"message": "Project not found."}`
  - `403 Forbidden`: Access denied (if Client attempts to view another client's project).

### POST `/projects`
Creates a new project.
*Allowed Roles: Admin, Project Manager, Client.*

- **Request Body**:
  ```json
  {
    "client_id": 1,
    "project_name": "Project Title",
    "project_type": "Film",
    "genre": "Orchestral",
    "mood_theme": "Dark",
    "reference_tracks": "Hans Zimmer",
    "delivery_format": "WAV 24-bit",
    "timeline": "2026-08-30",
    "revision_rounds": 3,
    "budget": 5000,
    "description": "Details...",
    "notes": "Composer notes..."
  }
  ```
- **Responses**:
  - `211 Created`: `{"message": "Project created successfully", "project_id": 5}`

### PUT `/projects/:id`
Updates project parameters.
*Allowed Roles: Admin, Project Manager.*

- **Request Body**: (Full project payload)
- **Responses**:
  - `200 OK`: `{"message": "Project updated successfully"}`

### PATCH `/projects/:id/status`
Transitions a project workflow status.
*Note: Clients can only set status to 'Revision Requested' or 'Approved'.*

- **Request Body**:
  ```json
  {
    "status": "Composition"
  }
  ```
- **Responses**:
  - `200 OK`: `{"message": "Project status updated to Composition"}`
  - `400 Bad Request`: Invalid status option.

### DELETE `/projects/:id`
Deletes a project.
*Allowed Roles: Admin, Project Manager.*

- **Responses**:
  - `200 OK`: `{"message": "Project deleted successfully"}`

---

## 3. Sub-resource Endpoints

### POST `/projects/:id/requirements`
Adds a requirement task to a project.
*Allowed Roles: Admin, PM.*

- **Request Body**:
  ```json
  {
    "title": "Violin recording",
    "description": "...",
    "priority": "High",
    "assigned_to": 3,
    "due_date": "2026-07-02"
  }
  ```

### PUT `/projects/:id/requirements/:reqId`
Updates requirement task details or completion status.

- **Request Body**:
  ```json
  {
    "status": "In Progress",
    "completion_percentage": 50
  }
  ```

### DELETE `/projects/:id/requirements/:reqId`
Deletes a task milestone.

---

### POST `/projects/:id/revisions`
Logs revision feedback and sets project status to `Revision Requested` (if submitted by Client).

- **Request Body**:
  ```json
  {
    "comments": "Slightly slow down the synth track"
  }
  ```

---

### POST `/projects/:id/files`
Uploads or logs reference audio file upload reference.

- **Request Body**:
  ```json
  {
    "file_name": "trailer_mix_v1.wav"
  }
  ```

---

## 4. Clients Module (`/api/clients`)

### GET `/clients`
Lists all client companies.
*Allowed Roles: Admin, PM, Composer.*

- **Responses**:
  - `200 OK`: Array of client objects.

### POST `/clients`
Creates a client company.
*Allowed Roles: Admin, PM.*

- **Request Body**:
  ```json
  {
    "company_name": "Nike",
    "contact_number": "+1-555-0144",
    "email": "alice@nike.com"
  }
  ```

---

## 5. Reporting and Dashboard

### GET `/dashboard/summary`
Retrieves overview counter statistics, upcoming deadlines list, recent logs, and metrics.

---

### GET `/reports/summary`
Retrieves report summary details, status/type distributions, revisions metrics, and overdue deadlines.

---

### GET `/reports/export/csv`
Returns a download stream of all project data formatted as a CSV spreadsheet.
