# CAMPORA
## Functional Features Document

**Project:** Smart Campus Issue Intelligence  
**Status:** Initial Feature Specification

---

## 1. Student Module

The Student Dashboard allows students to report campus issues and track their progress.

### 1.1 Student Authentication
- Student registration using full name, email and password.
- Student login and logout.
- Secure access to the student dashboard.
- Profile viewing and management.

### 1.2 Student Dashboard
- Display total complaints submitted.
- Display pending complaints.
- Display complaints currently in progress.
- Display resolved complaints.
- Show recent complaint activity.

### 1.3 Complaint Submission
Students should be able to:
- Enter a complaint title.
- Describe the issue in detail.
- Select the campus building.
- Enter the room number when applicable.
- Upload a photograph of the issue.
- Submit the complaint.

### 1.4 Complaint Tracking
- View all submitted complaints.
- View individual complaint details.
- Track complaint status.
- View assigned department when available.
- View priority level.
- View complaint updates and resolution history.

### 1.5 Profile
- View personal information.
- View registered department.
- Update permitted profile details.

---

## 2. Admin Module

The Admin Dashboard provides centralized control over campus complaints and maintenance activities.

### 2.1 Admin Dashboard
Display:
- Total complaints.
- Submitted complaints.
- Assigned complaints.
- In-progress complaints.
- Resolved complaints.
- High-priority complaints.
- Complaint statistics and charts.

### 2.2 Complaint Management
- View all student complaints.
- Search complaints.
- Filter by category, priority, building and status.
- View complaint descriptions and photographs.
- Review AI-generated summaries and classifications.
- Review suggested departments.
- Monitor complaint progress.

### 2.3 Staff Management
- View registered maintenance staff.
- View staff departments.
- View staff assignment information.
- Monitor staff workload.

### 2.4 Complaint Assignment
- Review department recommendations.
- View suitable maintenance staff.
- Assign complaints to staff.
- View assignment details.
- Monitor assigned complaints.

### 2.5 Monitoring and Analytics
- View complaint distribution by category.
- View priority distribution.
- Monitor resolution progress.
- Identify frequently reported campus issues.

---

## 3. Maintenance Staff Module

The Maintenance Dashboard helps staff manage and resolve assigned complaints.

### 3.1 Staff Dashboard
Display:
- Total assigned complaints.
- New assignments.
- In-progress complaints.
- Resolved complaints.

### 3.2 Assigned Complaints
Staff should be able to:
- View complaints assigned to them.
- View complaint title and description.
- View building and room information.
- View uploaded photographs.
- View priority and category.
- View assignment date.

### 3.3 Complaint Status Updates

Staff can update the status of assigned complaints:

- Assigned
- In Progress
- Resolved

### 3.4 Resolution Updates
- Add remarks about the work performed.
- Provide resolution messages.
- Maintain an update history.

---

## 4. AI Intelligence Module

CAMPORA uses Gemini AI to assist with complaint analysis.

### 4.1 Complaint Classification
- Analyze the student's complaint description.
- Identify the appropriate complaint category.
- Generate a short complaint summary.

### 4.2 Priority Detection
- Analyze complaint details.
- Suggest an appropriate priority level.
- Identify potentially urgent issues.

Priority levels:
- High
- Medium
- Low

### 4.3 Department Recommendation
Suggest the department responsible for handling the complaint based on its description and category.

### 4.4 Automatic Assignment Assistance
- Identify maintenance staff belonging to the suggested department.
- Help recommend suitable staff for assignment.
- Allow the admin to review and confirm the assignment.

AI-generated recommendations should be reviewable by administrators.

---

## 5. Notification and Activity Module

- Maintain complaint update history.
- Record important status changes.
- Display recent complaint activities.
- Keep students informed through their dashboard.

Real-time notifications may be added as a future enhancement.

---

## 6. Common Application Features

- Role-based dashboards.
- Secure login and logout.
- Responsive user interface.
- Search and filtering.
- Form validation.
- Loading indicators.
- Error and success messages.
- Secure data access through Supabase Row Level Security.

---

## 7. Feature Scope

### Initial Version
- Student complaint submission.
- Admin complaint management.
- Maintenance staff assignment and updates.
- Gemini-based complaint analysis.
- Department recommendations.
- Basic analytics.
- Complaint history and tracking.

### Future Enhancements
- Real-time notifications.
- Advanced analytics.
- Workload-based automatic staff selection.
- Additional campus integrations.

**End of Initial Feature Specification**