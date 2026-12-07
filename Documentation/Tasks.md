# CAMPORA
## Project Development Tasks

**Project:** Smart Campus Issue Intelligence  
**Status:** Development Planning

---

## Phase 1: Project Setup and Documentation

- [x] Create React + Vite frontend project.
- [x] Set up Supabase project.
- [x] Create the four database tables.
- [x] Enable Supabase Authentication.
- [x] Create initial Row Level Security policies.
- [x] Create private complaint photo storage bucket.
- [x] Install Supabase JavaScript client.
- [x] Configure Supabase client connection.
- [x] Verify basic Supabase connectivity.
- [x] Prepare project documentation.
- [ ] Review and finalize database security policies.

## Phase 2: Frontend Foundation

- [ ] Organize frontend folder structure.
- [ ] Configure Tailwind CSS.
- [ ] Set up React Router.
- [ ] Establish reusable components.
- [ ] Implement the CAMPORA color palette and typography.
- [ ] Create responsive sidebar and top navigation.
- [ ] Create common buttons, cards, forms and status badges.

## Phase 3: Landing and Authentication Pages

- [ ] Build the CAMPORA landing page.
- [ ] Build the login page.
- [ ] Build student registration page.
- [ ] Add form validation.
- [ ] Display authentication errors and success messages.
- [ ] Connect login and registration to Supabase Authentication.
- [ ] Implement role-based navigation.
- [ ] Configure authorized Admin and Maintenance account creation.

## Phase 4: Student Dashboard

- [ ] Build the Student Dashboard.
- [ ] Display complaint statistics.
- [ ] Create complaint submission form.
- [ ] Allow optional complaint photo uploads.
- [ ] Connect complaint submission to Supabase.
- [ ] Display the student's complaint history.
- [ ] Add complaint details and status tracking.
- [ ] Allow students to view their own complaint updates.

## Phase 5: Admin Dashboard

- [ ] Build the Admin Dashboard.
- [ ] Display overall complaint statistics.
- [ ] Display all authorized complaint records.
- [ ] Create complaint details view.
- [ ] Display AI-generated recommendations.
- [ ] Allow admin to review and modify recommendations.
- [ ] Allow admin to assign maintenance staff.
- [ ] Display assignment and complaint progress.
- [ ] Add basic management and filtering features.

## Phase 6: Maintenance Staff Dashboard

- [ ] Build the Maintenance Dashboard.
- [ ] Display assigned complaints.
- [ ] Show complaint descriptions and photographs.
- [ ] Allow staff to update complaint status.
- [ ] Allow staff to add progress messages.
- [ ] Store updates in the database.
- [ ] Display completed and pending tasks.

## Phase 7: Connect the Complete Workflow

- [ ] Connect all dashboards to Supabase.
- [ ] Implement complaint submission and retrieval.
- [ ] Implement admin-confirmed staff assignment.
- [ ] Implement complaint status updates.
- [ ] Maintain complaint update history.
- [ ] Ensure students see their own complaint progress.
- [ ] Ensure staff see only authorized assignments.
- [ ] Test the complete complaint lifecycle.

## Phase 8: Gemini AI Integration

- [ ] Configure secure server-side Gemini API access.
- [ ] Analyze submitted complaint descriptions.
- [ ] Generate short complaint summaries.
- [ ] Suggest complaint categories.
- [ ] Recommend priority levels.
- [ ] Suggest responsible departments.
- [ ] Display AI results to the admin.
- [ ] Allow admin to confirm or modify AI recommendations.
- [ ] Handle AI errors and unavailable responses.

## Phase 9: Additional Features

- [ ] Explore Supabase Realtime for live updates.
- [ ] Add notification indicators.
- [ ] Improve dashboard filtering and search.
- [ ] Add useful complaint analytics.
- [ ] Improve loading, empty and error states.

## Phase 10: Testing and Deployment

- [ ] Test student registration and login.
- [ ] Test Admin and Maintenance authentication.
- [ ] Test role-based access restrictions.
- [ ] Test complaint submission and photo uploads.
- [ ] Test AI classification.
- [ ] Test staff assignment.
- [ ] Test complaint status updates.
- [ ] Verify RLS and storage security.
- [ ] Test responsive layouts.
- [ ] Fix identified bugs.
- [ ] Configure production environment variables.
- [ ] Deploy the application using Vercel.
- [ ] Perform final application testing.

---

## Development Guidelines

1. Follow the phases in the specified order.
2. Do not skip existing project setup or recreate completed work.
3. Inspect the existing files before making changes.
4. Preserve the existing Supabase configuration and environment variables.
5. Use reusable React components.
6. Maintain the approved CAMPORA UI design.
7. Keep API secrets out of frontend code.
8. Do not use hardcoded dummy data as a substitute for actual backend integration in completed features.
9. Test each major feature before proceeding.
10. Update this task checklist as development progresses.

**Development Goal:** Build a secure, responsive and fully functional campus complaint management platform.

**End of Development Tasks**