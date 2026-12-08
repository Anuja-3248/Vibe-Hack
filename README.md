# CAMPORA — Smart Campus Issue Intelligence

**CAMPORA** is a full-stack, role-based campus maintenance and complaint management platform powered by **React + Vite**, **Supabase**, and **Google Gemini AI**. It connects Students, Campus Administrators, and Maintenance Staff in one auditable workflow—from complaint submission and private photo evidence to AI-assisted triage, manual admin assignment, and verified resolution.

---

## Live Deployment

- **Live Web App (Vercel):** https://campora-five.vercel.app/
- **GitHub Repository:** https://github.com/Anuja-3248/Vibe-Hack
- **Deployment Architecture:** React SPA hosted on **Vercel** (`frontend/` root directory with `frontend/vercel.json` SPA rewrites) connected to **Supabase** (PostgreSQL + Auth + Private Storage + Deno Edge Functions).

---

## Key Features

### Student Portal
- **Role-Protected Auth:** Registration, sign-in, session persistence, and password reset via Supabase Auth (`student` role).
- **Complaint Submission:** Structured reporting with title, description, category, campus building, room/zone, and optional photo attachment (JPG, JPEG, PNG, WEBP up to 5 MB).
- **Non-Blocking Gemini AI Suggestions:** Immediately after a complaint is saved, students receive advisory AI suggestions (**Category**, **Priority**, **Department**, **Summary**, and **Priority Reason**)—submission never fails if AI is unavailable.
- **Live Tracking & Views:** Searchable/filterable complaint history with **Table** and cursor-reactive **Cards** (`DirectionAwareHover`) views, signed private photo previews, and complete audit timeline.

### Campus Admin Portal
- **Executive Analytics & Overview:** KPI counters, Campus Health gauge, Status/Category/Priority/Building charts enhanced with subtle 3D **Tilt** cards, and live Staff Workload snapshots.
- **AI Triage Review & Override:** Displays Gemini's advisory suggestions (`ai_category`, `ai_priority`, `ai_department`, `ai_summary`, `ai_reason`) separately from confirmed fields, with **Run / Refresh AI** and **Load Suggestions** actions. Admins always confirm or modify Category, Priority, and Department manually.
- **Verified Staff Assignment:** Assigns complaints to real Maintenance Staff profiles (`role = 'maintenance'`) with workload visibility, department filtering, duplicate-assignment protection, and confirmation dialog.

### Maintenance Staff Portal
- **Scoped Task Queue:** Maintenance users see only complaints assigned to their own profile (`is_assigned_staff()` RLS).
- **Controlled Workflow Updates:** Enforces `Submitted → Assigned → In Progress → Resolved` transitions with required work/resolution notes logged to `issue_updates` and authorized access to student-uploaded photos via short-lived signed URLs.

---

## User Roles & Routes

| Role | Access | Key Routes |
| :--- | :--- | :--- |
| **Public / Auth** | Landing page, registration, login, password reset | `/`, `/register`, `/login`, `/reset-password`, `/auth/callback` |
| **Student** | Submit complaints, upload optional photos, track timelines | `/student/dashboard`, `/student/submit-complaint`, `/student/complaints`, `/student/profile` |
| **Admin** | Review AI triage, edit priority/category/department, assign staff, analytics | `/admin/dashboard`, `/admin/complaints`, `/admin/pending`, `/admin/staff`, `/admin/analytics`, `/admin/reports`, `/admin/settings` |
| **Maintenance Staff** | View assigned tasks, add progress notes, update status to `In Progress` / `Resolved` | `/staff/dashboard`, `/staff/complaints`, `/staff/in-progress`, `/staff/completed`, `/staff/profile` |

---

## Technology Stack

- **Frontend:** React 19, Vite 8, Tailwind CSS v4, React Router v7, Lucide React
- **UI & Micro-Interactions:** 21st.dev cursor-reactive components (`Tilt`, `Spotlight`, `ShineBorder`, `DirectionAwareHover`, `Magnetic` built with `motion/react`, `clsx`, `tailwind-merge`), React Bits (`Particles`, `BlurText`, `ShinyText`, `ScrollReveal`, `AnimatedContent`, `CountUp`, `SpotlightCard`), GSAP — with full `prefers-reduced-motion`, fine-pointer, and keyboard accessibility guards
- **Backend & Database:** Supabase (PostgreSQL with Row Level Security & SQL triggers)
- **Authentication:** Supabase Auth (role-based routing backed by `public.profiles`)
- **File Storage:** Supabase Private Storage (`issue-photos` bucket + short-lived signed URLs)
- **AI Intelligence:** Google Gemini API (`gemini-2.5-flash`) via Supabase Deno Edge Function (`analyze-complaint`)
- **Deployment:** Vercel (Frontend) + Supabase Cloud (DB, Auth, Storage, Edge Functions)

---

## Security & Architecture Highlights

- **Strict Row Level Security (RLS):** Enabled across `profiles`, `issues`, `assignments`, and `issue_updates` with `SECURITY DEFINER` role helpers (`is_admin`, `is_student`, `is_maintenance`, `is_assigned_staff`).
- **Trigger-Enforced Integrity:** Database triggers (`sanitize_issue_insert`, `protect_issue_update`, `validate_issue_update_entry`) prevent privilege escalation, lock AI columns (`ai_category`, `ai_priority`, `ai_department`, `ai_summary`, `ai_reason`) to `service_role`, and enforce valid staff workflow transitions.
- **Private Photo Storage:** `issue-photos` keeps `public = false`; all previews use short-lived signed URLs (`createSignedUrl`) restricted to authorized owners, admins, and assigned staff.
- **Zero Exposed Backend Secrets:** `GEMINI_API_KEY` and `SUPABASE_SERVICE_ROLE_KEY` exist **only** inside Supabase Edge Function Secrets. The Edge Function verifies user JWTs, validates complaint ownership/role, enforces an 8 KB payload cap, applies per-user rate limiting (15 requests/minute), and enforces a 12-second timeout.
- **Human-in-the-Loop AI:** Gemini never auto-assigns maintenance staff, changes complaint status, or resolves complaints.

---

## Project Structure

```text
Vibe-Hack/
├── Documentation/                 # PRD, user flows, research, tech stack, UI specs
├── frontend/                      # React + Vite application (Vercel Root Directory)
│   ├── public/                    # Static assets (favicon)
│   ├── src/
│   │   ├── assets/                # Campus imagery
│   │   ├── components/            # Role UI, common widgets, 21st.dev ui/, reactbits/
│   │   ├── context/               # AuthContext, AdminSampleContext, StaffSampleContext
│   │   ├── data/                  # Category, building, and department reference constants
│   │   ├── layouts/               # Public, Auth, Dashboard, Admin, and Staff shells
│   │   ├── lib/                   # Shared utilities (cn)
│   │   ├── pages/                 # Public, Auth, Student, Admin, and Staff pages
│   │   ├── routes/                # AppRoutes + ProtectedRoute / PublicAuthRoute guards
│   │   ├── services/              # complaintService.js (CRUD, Storage, Edge Function)
│   │   ├── styles/                # theme.css (Tailwind v4 tokens & keyframes)
│   │   └── supabaseClient.js      # Supabase client initialization
│   ├── index.html
│   ├── package.json
│   ├── vercel.json                # Vercel SPA fallback rewrite configuration
│   └── vite.config.js
├── supabase/
│   ├── functions/
│   │   └── analyze-complaint/
│   │       └── index.ts           # Server-side Gemini 2.5 Flash triage Edge Function
│   └── migrations/
│       ├── 20261207_phase6a_auth_profiles_rls.sql
│       ├── 20261208_phase7a_complaints_rls.sql
│       ├── 20261208_phase7b_assignments_rls.sql
│       ├── 20261208_phase7c_staff_progress_rls.sql
│       ├── 20261208_phase8_issue_photos_storage.sql
│       └── 20261208_phase9_gemini_ai_triage.sql
├── .gitignore
└── README.md
```

---

## Local Development Setup

### Prerequisites
- Node.js `^20.19.0 || >=22.12.0`
- A Supabase project with the SQL migrations in `supabase/migrations/` executed in order

### 1. Configure Frontend Environment
Create `frontend/.env.local` with **only** the public Supabase client credentials:

```env
VITE_SUPABASE_URL=https://<your-project-ref>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=<your-supabase-publishable-key>
```

> Never place `GEMINI_API_KEY` or `SUPABASE_SERVICE_ROLE_KEY` in `frontend/.env.local` or any `VITE_` variable.

### 2. Install Dependencies & Run Locally

```bash
cd frontend
npm install
npm run dev
```

Build and lint checks:

```bash
cd frontend
npm run build
npm run lint
```

### 3. Deploy the Gemini Edge Function (Supabase CLI)

```bash
npx supabase login
npx supabase link --project-ref <your-project-ref>
npx supabase secrets set GEMINI_API_KEY="<your-google-ai-studio-key>"
npx supabase functions deploy analyze-complaint
```

---

## Vercel Deployment Settings

| Setting | Value |
| :--- | :--- |
| **Root Directory** | `frontend` |
| **Framework Preset** | `Vite` |
| **Build Command** | `npm run build` |
| **Output Directory** | `dist` |
| **Node.js Version** | `22.x` (or `24.x`) |
| **Environment Variables** | `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` |

Also add `https://<your-vercel-domain>.vercel.app/**` to **Supabase Dashboard → Authentication → URL Configuration → Redirect URLs** after deployment.

---

**CAMPORA — Report. Assign. Resolve.**
