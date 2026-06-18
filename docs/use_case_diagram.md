# Use Case Diagram

This document presents the system use cases categorized by role permissions (Admin, Project Manager, Music Composer/Producer, and Client).

```mermaid
graph TD
    %% Actors
    Admin((Admin))
    PM((Project Manager))
    Composer((Composer / Producer))
    Client((Client Actor))

    %% Use Cases
    UC1(Create & Update Project Briefs)
    UC2(Delete Projects)
    UC3(Create & Manage Client Profiles)
    UC4(Reset User Passwords)
    UC5(Create & Assign Requirements/Tasks)
    UC6(Update Task Status & Completion %)
    UC7(Transition Project Workflow Status)
    UC8(Upload Audio Mockups / Reference Tracks)
    UC9(Submit Revision Feedback)
    UC10(Approve and Lock Composition)
    UC11(View Analytics Reports & Export CSV)
    UC12(View Personal Dashboard Panel)

    %% Admin Linkages
    Admin --> UC1
    Admin --> UC2
    Admin --> UC3
    Admin --> UC4
    Admin --> UC5
    Admin --> UC7
    Admin --> UC8
    Admin --> UC11
    Admin --> UC12

    %% PM Linkages
    PM --> UC1
    PM --> UC3
    PM --> UC5
    PM --> UC7
    PM --> UC8
    PM --> UC11
    PM --> UC12

    %% Composer Linkages
    Composer --> UC6
    Composer --> UC8
    Composer --> UC11
    Composer --> UC12

    %% Client Linkages
    Client --> UC1
    Client --> UC9
    Client --> UC10
    Client --> UC12
```

### Access Control Matrix

| Use Case | Admin | Project Manager | Music Composer | Client |
|:---|:---:|:---:|:---:|:---:|
| **Create Project** | Yes | Yes | No | Yes (Self Brief) |
| **Edit Project** | Yes | Yes | No | No |
| **Delete Project** | Yes | Yes | No | No |
| **Create Client** | Yes | Yes | No | No |
| **Manage Tasks** | Yes | Yes | No | No |
| **Update Task %** | Yes | Yes | Yes | No |
| **Request Revision**| Yes | Yes | Yes | Yes |
| **Approve / Accept** | Yes | Yes | No | Yes |
| **View Analytics** | Yes | Yes | Yes | No |
| **Reset Passwords** | Yes | No | No | No |
