# CAMPORA
## Technology Stack Documentation

**Project:** Smart Campus Issue Intelligence  
**Status:** Initial Draft

---

## 1. Frontend

### React
Used to build the user interface and role-based dashboards.

Responsibilities:
- Landing page.
- Login and registration.
- Student dashboard.
- Admin dashboard.
- Maintenance dashboard.
- Reusable UI components.

### Vite
Used as the frontend development and build tool.

Responsibilities:
- Local development server.
- Fast development experience.
- Production build generation.

### JavaScript
Used as the primary programming language for frontend development.

### Tailwind CSS
Used for styling and responsive interface design.

Responsibilities:
- Layouts and spacing.
- Typography.
- Colours and themes.
- Responsive components.
- Consistent design system.

---

## 2. Backend and Database

### Supabase

Supabase provides the backend services for CAMPORA.

### PostgreSQL Database
Stores application information, including:
- User profiles.
- Campus complaints.
- Staff assignments.
- Complaint updates.

### Supabase Authentication
Handles:
- Student registration.
- User login and logout.
- Authentication sessions.
- User identity verification.

### Row Level Security (RLS)
Protects database records by restricting access according to authenticated users and their permissions.

### Supabase Storage
Stores complaint photographs and provides controlled access to uploaded files.

### Supabase Realtime
May be used for live complaint updates and notifications if required.

---

## 3. Artificial Intelligence

### Gemini API

Gemini is used for AI-assisted complaint analysis.

Responsibilities:
- Understand complaint descriptions.
- Classify complaints into appropriate categories.
- Generate short complaint summaries.
- Suggest priority levels.
- Recommend responsible departments.

AI-generated results should be validated and stored before being used in the assignment workflow.

The Gemini API key must remain on the server side and must never be exposed in frontend code.

---

## 4. Development Tools

### Antigravity
Used as the AI-assisted development environment for building and managing the project.

### Git and GitHub
Used for source code version control and project backup.

### Visual Studio Code
Used for code inspection and manual editing when required.

---

## 5. Deployment

### Vercel
Planned platform for frontend deployment.

The application will be deployed after development, testing and configuration of production environment variables.

---

## 6. Technology Integration Flow

1. React displays the CAMPORA interface.
2. Supabase Auth handles user authentication.
3. React communicates with Supabase through the Supabase JavaScript client.
4. PostgreSQL stores complaint and application records.
5. Supabase Storage stores complaint photographs.
6. Gemini analyzes complaint information through a secure backend.
7. AI results are stored in Supabase.
8. Admin reviews recommendations and confirms staff assignments.
9. Staff updates complaint status.
10. Students track complaint progress through the application.

---

## 7. Security Considerations

- Keep secret API keys on the server side.
- Use environment variables for configuration.
- Enable and configure Supabase RLS policies.
- Restrict access based on trusted user roles.
- Validate user inputs.
- Protect private complaint photographs.
- Never expose service-role credentials in frontend code.

**End of Technology Stack Documentation**