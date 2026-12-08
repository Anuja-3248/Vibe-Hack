# CAMPORA — Smart Campus Issue Intelligence

- **Chosen Vertical:** **Campus** (University & College Campus Facilities & Maintenance Management)
- **Live Application Link:** https://campora-five.vercel.app/
- **GitHub Repository:** https://github.com/Anuja-3248/Vibe-Hack

---

## Problem Identified

Higher-education campuses experience frequent maintenance and infrastructure issues—including electrical faults, plumbing leaks, sanitation concerns, damaged classroom furniture, and Wi-Fi/technical disruptions. On most campuses, reporting relies on disconnected channels (verbal complaints, phone calls, paper logs, or informal messaging), leading to:
- **Zero visibility** for students once an issue is reported.
- **Manual triage bottlenecks** for campus administrators sorting vague or uncategorized requests.
- **Lack of accountability and audit trails** when assigning and verifying repair work across maintenance teams.

---

## Target Audience

| Audience | Role in CAMPORA | Primary Needs |
| :--- | :--- | :--- |
| **Students** (`student`) | Issue reporters & trackers | Fast complaint filing with location/photo proof and transparent real-time progress updates |
| **Campus Administrators** (`admin`) | Triage & dispatch coordinators | AI-assisted categorization/prioritization, workload visibility, and controlled staff assignment |
| **Maintenance Staff** (`maintenance`) | Field technicians & resolvers | Scoped view of assigned tasks, authorized photo inspection, and structured status/note logging |

---

## Proposed Solution

**CAMPORA** is a full-stack, role-based campus issue intelligence platform built with **React + Vite**, **Supabase**, and **Google Gemini AI**. It replaces fragmented maintenance reporting with a single auditable pipeline where students submit issues with optional private photo evidence, Gemini AI generates structured triage recommendations on the server, administrators retain final authority to confirm details and assign staff, and technicians log progress until verified resolution.

---

## Approach and Logic (Workflows, Decision-Making & Underlying Rules)

### 1. End-to-End Complaint Workflow
Every complaint follows a strictly enforced state machine:

```text
Submitted  ──►  Assigned  ──►  In Progress  ──►  Resolved
(Student)       (Admin)          (Staff)          (Staff / Admin)
```

### 2. AI Triage Decision-Making (`analyze-complaint` Edge Function)
When a complaint is submitted (or re-analyzed by an admin), the server-side Supabase Edge Function calls **Google Gemini (`gemini-2.5-flash`)** on `title` and `description` and normalizes output against strict allowlists:
- **Categories:** `Electrical`, `Plumbing`, `Cleaning`, `Infrastructure`, `Furniture`, `Wi-Fi / Technical`, `Other`
- **Priority Rules:**
  - `Urgent`: Immediate safety hazards (e.g., electrical sparks, exposed wiring, major flooding, broken exterior locks)
  - `High`: Severe classroom or critical utility disruption
  - `Medium`: Standard repair affecting daily campus use
  - `Low`: Minor cosmetic or non-urgent wear
- **Recommended Departments:** `Electrical Department`, `Plumbing Department`, `Housekeeping Department`, `Infrastructure Department`, `IT Department`, `General Maintenance`
- **Human-in-the-Loop Rule:** AI outputs are stored separately (`ai_category`, `ai_priority`, `ai_department`, `ai_summary`, `ai_reason`) and remain **strictly advisory**. AI never auto-assigns staff, modifies `status`, or resolves complaints.
- **Resilient Fallback:** Complaint creation succeeds immediately before AI analysis runs; if Gemini times out (`12s`), hits quota (`429`), or is unavailable, the complaint remains saved for manual admin triage.

### 3. Underlying Database, Trigger & Security Rules
- **Strict Row Level Security (RLS):** Enabled across `profiles`, `issues`, `assignments`, and `issue_updates` using `SECURITY DEFINER` helpers (`is_admin()`, `is_student()`, `is_maintenance()`, `is_assigned_staff()`).
- **Database Triggers:**
  - `sanitize_issue_insert`: Forces initial status (`Submitted`), default priority (`Medium`), and clears client-supplied AI columns on insert.
  - `protect_issue_update`: Locks `ai_*` columns to `service_role`, prevents maintenance staff from modifying student fields or reopening `Resolved` complaints, and permits only `Assigned → In Progress → Resolved` staff transitions.
  - `validate_issue_update_entry`: Requires non-empty audit notes on status updates.
- **Private Photo Rules:** Stored in private bucket `issue-photos` (`public = false`; `JPG`, `JPEG`, `PNG`, `WEBP` up to `5 MB`) and rendered via short-lived signed URLs (`createSignedUrl`) for the owning student, administrators, and assigned maintenance staff only.
- **Server-Side AI Guardrails:** Verifies Supabase Auth JWT, enforces caller role/ownership (`student` owner or `admin`), caps request size at `8 KB`, and rate-limits at `15` requests/minute per user.

---

## Technology Stack

- **Frontend:** React 19, Vite 8, Tailwind CSS v4, React Router v7, Lucide React
- **Interactive UI Components:** 21st.dev cursor-reactive components (`Tilt`, `Spotlight`, `ShineBorder`, `DirectionAwareHover`, `Magnetic` built with `motion/react`, `clsx`, `tailwind-merge`), React Bits (`Particles`, `BlurText`, `ShinyText`, `ScrollReveal`, `AnimatedContent`, `CountUp`, `SpotlightCard`), and GSAP — with `prefers-reduced-motion`, fine-pointer, and keyboard accessibility guards
- **Backend & Database:** Supabase (PostgreSQL + RLS + SQL Triggers)
- **Authentication:** Supabase Auth (`profiles` role-based routing)
- **Storage:** Supabase Private Storage (`issue-photos`)
- **AI Integration:** Google Gemini API (`gemini-2.5-flash`) via Supabase Deno Edge Function
- **Deployment:** Vercel (Frontend SPA) + Supabase Cloud (Backend & Edge Functions)

---

## How It Works (Main Features & Usage)

### Student Workflow
1. Register or sign in on `/register` or `/login` to enter `/student/dashboard`.
2. Open **Submit Complaint** (`/student/submit-complaint`), enter title, description, category, building, room/zone, and optionally attach a photo (`<= 5 MB`).
3. Submit to save immediately and view live **AI Analysis Suggestions** (advisory category, priority, department, summary, and reasoning).
4. Monitor updates on `/student/complaints` in **Table** or **Cards** (`DirectionAwareHover`) view, open complaint modals for signed photo previews, and follow the audit timeline.

### Admin Workflow
1. Sign in as `admin` to access `/admin/dashboard` and `/admin/analytics` (status, category, priority, and building charts with 3D `Tilt` analytics cards).
2. Open any complaint in `/admin/complaints` or `/admin/pending` to inspect student details, uploaded photo, and **AI Recommendation Context**.
3. Use **Load Suggestions** or **Run / Refresh AI**, manually confirm or override **Category**, **Priority**, and **Department**, select an available Maintenance Staff member, and confirm assignment.

### Maintenance Staff Workflow
1. Sign in as `maintenance` to view `/staff/dashboard` and `/staff/complaints` (filtered exclusively to complaints assigned to that technician).
2. Open a task, inspect the location and photo evidence, click **Start Work** (`In Progress`), log progress notes, and mark **Resolved** with a required completion summary.

---

## Deployment Instructions (Running Locally & Production)

### Prerequisites
- Node.js `^20.19.0 || >=22.12.0`
- A Supabase project with migrations in `supabase/migrations/` applied in order (`phase6a` → `phase9`) and a private `issue-photos` Storage bucket

### 1. Configure Environment Variables
Create `frontend/.env.local` containing **only** client-safe Supabase variables:

```env
VITE_SUPABASE_URL=https://<your-project-ref>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=<your-supabase-publishable-key>
```

> Never put `GEMINI_API_KEY` or `SUPABASE_SERVICE_ROLE_KEY` in `frontend/.env.local` or any `VITE_` variable.

### 2. Install & Run Locally

```bash
cd frontend
npm install
npm run dev
```

Test, lint, and production build verification:

```bash
cd frontend
npm test
npm run lint
npm run build
```

### 3. Deploy the Gemini Edge Function (Supabase CLI)

```bash
npx supabase login
npx supabase link --project-ref <your-project-ref>
npx supabase secrets set GEMINI_API_KEY="<your-google-ai-studio-key>"
npx supabase functions deploy analyze-complaint
```

### 4. Production Deployment (Vercel)
- **Root Directory:** `frontend` (includes [frontend/vercel.json](frontend/vercel.json) SPA rewrite for React Router routes)
- **Build Command:** `npm run build` | **Output Directory:** `dist` | **Node.js:** `22.x` (or `24.x`)
- **Environment Variables:** `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`
- **Supabase Auth URLs:** Add `https://campora-five.vercel.app` and `https://campora-five.vercel.app/**` to **Authentication → URL Configuration**

---

## Project Structure

```text
Vibe-Hack/
├── Documentation/                 # PRD, user flows, research, tech stack, UI specs
├── frontend/                      # React + Vite SPA (Vercel Root Directory)
│   ├── src/
│   │   ├── components/            # Role UI, common widgets, 21st.dev ui/, reactbits/
│   │   ├── context/               # AuthContext, AdminSampleContext, StaffSampleContext
│   │   ├── layouts/               # Public, Auth, Dashboard, Admin, and Staff layouts
│   │   ├── pages/                 # Public, Auth, Student, Admin, and Staff pages
│   │   ├── routes/                # AppRoutes + ProtectedRoute / PublicAuthRoute
│   │   ├── services/              # complaintService.js (CRUD, Storage, Edge Function)
│   │   └── styles/                # theme.css (Tailwind v4 theme & animations)
│   ├── package.json
│   ├── vercel.json
│   └── vite.config.js
├── supabase/
│   ├── functions/analyze-complaint/index.ts
│   └── migrations/                # Phase 6A through Phase 9 SQL schema & RLS policies
├── .gitignore
└── README.md
```

---

## Assumptions and Limitations

### Assumptions
- **Role Provisioning:** Public sign-up creates `student` profiles; `admin` and `maintenance` accounts are provisioned/assigned in Supabase (`public.profiles`).
- **Campus Reference Lists:** Buildings, complaint categories, and maintenance departments use structured options configured in `frontend/src/data/`.
- **Connectivity:** Database persistence, signed photo loading, and AI triage require network access to Supabase Cloud and Google Gemini API.

### Limitations
- **Text-Only AI Analysis:** Gemini analyzes complaint `title` and `description` text only and does not currently inspect uploaded photographs via vision models.
- **AI Availability & Rate Limits:** Subject to Google Gemini API quota, an in-function `15` req/min/user rate limit, an `8 KB` payload cap, and a `12s` timeout (gracefully falling back to manual admin review).
- **Single Photo & Single Assignment:** Each complaint supports one optional image attachment (`<= 5 MB`) and one active staff assignment record at a time.
- **No External Push/SMS Alerts:** Status changes update in real time inside the web app and `issue_updates` audit logs without SMS or mobile push notifications.

---

**Live Application:** https://campora-five.vercel.app/
**CAMPORA — Report. Assign. Resolve.**
