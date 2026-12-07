# CAMPORA
## User Flows Document

**Project:** Smart Campus Issue Intelligence  
**Status:** Initial Draft

---

## 1. Overall Application Flow

CAMPORA is a single web application with three role-based experiences.

The overall flow is:

1. User opens the CAMPORA website.
2. User selects Login or Student Registration.
3. User logs in using their credentials.
4. System identifies the user's authorized role.
5. User is redirected to the appropriate dashboard.
6. User accesses features according to their role.

**Dashboard routing:**
- Student → Student Dashboard
- Admin → Admin Dashboard
- Maintenance Staff → Maintenance Dashboard

Admin and Maintenance Staff accounts are created or authorized through an administrative process. They cannot register themselves through public student registration.

---

## 2. Student User Flow

### Step 1: Registration
- Student opens the registration page.
- Enters full name, email, password and department.
- Submits the registration form.
- System creates the student account.
- Student completes email verification if required.

### Step 2: Login
- Student enters email and password.
- System verifies credentials.
- Student is redirected to the Student Dashboard.

### Step 3: Dashboard
Student can view:
- Total complaints.
- Pending complaints.
- In-progress complaints.
- Resolved complaints.
- Recent complaint activity.

### Step 4: Submit Complaint
- Student clicks Submit Complaint.
- Enters complaint title.
- Describes the problem.
- Selects building.
- Enters room number if applicable.
- Uploads a photograph if available.
- Submits the complaint.

### Step 5: AI Analysis
- Complaint is stored in the database.
- Complaint description is sent securely for Gemini analysis.
- AI generates a summary.
- AI identifies category and priority.
- AI suggests the responsible department.
- Analysis results are stored with the complaint.

### Step 6: Complaint Tracking
- Student opens My Complaints.
- Selects a complaint.
- Views its category, priority, location and status.
- Views updates added by maintenance staff.
- Tracks progress until resolution.

### Step 7: Logout
- Student selects Logout.
- Session is securely terminated.

---

## 3. Admin User Flow

### Step 1: Admin Login
- Admin opens the login page.
- Enters authorized credentials.
- System verifies the account and admin role.
- Admin is redirected to the Admin Dashboard.

### Step 2: View Dashboard
Admin can view:
- Total complaints.
- Submitted complaints.
- Assigned complaints.
- In-progress complaints.
- Resolved complaints.
- High-priority complaints.
- Category-wise analytics.

### Step 3: Review Complaints
- Admin opens the complaints section.
- Views all complaints.
- Filters by status, category, priority or building.
- Opens an individual complaint.
- Reviews its description and photograph.
- Checks AI-generated summary and recommendations.

### Step 4: Assign Maintenance Staff
- Admin reviews the suggested department.
- System displays suitable staff from that department.
- Admin reviews available staff.
- Admin selects a suitable staff member.
- Admin confirms the assignment.
- Assignment details are saved.
- Complaint status is updated to Assigned.

### Step 5: Monitor Progress
- Admin views assigned complaints.
- Checks staff updates.
- Monitors complaint progress.
- Reviews completed and unresolved complaints.

### Step 6: Logout
- Admin logs out securely.

---

## 4. Maintenance Staff User Flow

### Step 1: Staff Login
- Staff opens the login page.
- Enters authorized credentials.
- System verifies the account and role.
- Staff is redirected to the Maintenance Dashboard.

### Step 2: View Dashboard
Staff can view:
- Total assignments.
- New assignments.
- In-progress complaints.
- Resolved complaints.

### Step 3: View Assigned Complaints
- Staff opens Assigned Complaints.
- Views complaints assigned to them.
- Selects an individual complaint.
- Reviews complaint description.
- Views building and room details.
- Views uploaded photographs.
- Checks priority and category.

### Step 4: Start Work
- Staff opens an assigned complaint.
- Changes status to In Progress.
- Adds an optional progress message.
- System records the update.

### Step 5: Resolve Complaint
- Staff completes the maintenance work.
- Changes status to Resolved.
- Adds a resolution message.
- System stores the update.
- Student can view the latest status.

### Step 6: Logout
- Staff logs out securely.

---

## 5. Complete Complaint Lifecycle

The central CAMPORA workflow is:

**Student submits complaint**
↓
**Complaint is stored**
↓
**Gemini AI analyzes complaint**
↓
**Category, priority and department are suggested**
↓
**Admin reviews recommendation**
↓
**Admin confirms staff assignment**
↓
**Staff receives assignment**
↓
**Staff updates status to In Progress**
↓
**Staff resolves complaint**
↓
**Student tracks the final status**

---

## 6. Authentication and Access Flow

- Every user must authenticate before accessing protected dashboards.
- Dashboard access is determined by the user's trusted role.
- Students can access their own complaints.
- Maintenance staff can access their assigned complaints.
- Admins can manage campus complaints and assignments.
- Unauthorized users cannot access restricted pages.
- Logging out ends the authenticated session.

---

## 7. Error and Exception Flows

The application should handle:

- Invalid login credentials.
- Missing or invalid registration details.
- Unverified email addresses.
- Failed complaint submission.
- Photo upload failures.
- AI service errors.
- No available maintenance staff.
- Failed status updates.
- Unauthorized dashboard access.
- Network or database errors.

The application should display clear messages and allow users to retry appropriate actions.

**End of Initial User Flows Document**