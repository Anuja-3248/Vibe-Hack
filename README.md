# CAMPORA — Smart Campus Issue Intelligence

CAMPORA is a smart campus complaint management platform designed to simplify how students report campus issues and how administrators manage their resolution.

The platform provides a centralized system for complaint submission, AI-assisted analysis, staff assignment and complaint tracking.

## Problem

Campus issues such as electrical failures, plumbing problems, damaged infrastructure and sanitation concerns can be difficult to manage through disconnected reporting methods.

CAMPORA aims to make this process more organized, transparent and efficient.

## Key Features

- Student complaint submission.
- Optional complaint photo uploads.
- AI-assisted complaint classification.
- Priority and department recommendations.
- Admin review and staff assignment.
- Maintenance task management.
- Complaint status tracking.
- Role-based dashboards.

## User Roles

| Role | Responsibilities |
|---|---|
| Student | Submit and track complaints |
| Admin | Manage complaints and assign staff |
| Maintenance Staff | Handle assigned complaints and update progress |

## Technology Stack

- **Frontend:** React, Vite, JavaScript, Tailwind CSS
- **Backend:** Supabase
- **Database:** PostgreSQL
- **Authentication:** Supabase Auth
- **Storage:** Supabase Storage
- **AI:** Google Gemini API
- **Development:** Antigravity, Git, GitHub
- **Deployment:** Vercel

## Complaint Workflow

1. Student submits a complaint.
2. AI analyzes the complaint and suggests relevant details.
3. Admin reviews the complaint and AI recommendations.
4. Admin confirms the maintenance staff assignment.
5. Staff works on the complaint and updates its status.
6. Student tracks the complaint until resolution.

## Project Structure

```text
Vibe-Hack/
│
├── Documentation/
│   ├── PRD.md
│   ├── Problem-Statement.md
│   ├── Research.md
│   ├── Features.md
│   ├── User-Flows.md
│   ├── Tech-stack.md
│   ├── Tasks.md
│   └── ui-design.md
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── .env.local
│
├── ui/
│
├── .gitignore
└── README.md
```

## Current Development Status

The initial database tables, authentication provider configuration, private photo storage bucket and Supabase frontend connection have been set up.

Frontend development and complete workflow integration are planned next.

## Security

- Role-based access restrictions.
- Supabase Row Level Security.
- Protected complaint photo storage.
- Secure handling of API credentials.
- Server-side Gemini API integration.

## Project Goal

To create a reliable, user-friendly and intelligent platform that improves campus issue reporting, assignment and resolution.

---

**CAMPORA — Report. Assign. Resolve.**