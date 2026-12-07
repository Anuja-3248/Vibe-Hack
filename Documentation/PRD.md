# CAMPORA
## Product Requirements Document (PRD)

**Project Name:** CAMPORA  
**Project Type:** Smart Campus Issue Intelligence Platform  
**Document Status:** Initial Draft

---

## 1. Project Overview

CAMPORA is a Smart Campus Issue Intelligence platform designed to simplify and improve the way campus-related complaints are reported, managed, assigned and resolved.

The platform provides a centralized system where students can report problems within their campus, administrators can monitor and manage complaints, and maintenance staff can handle assigned issues.

CAMPORA uses AI-assisted complaint classification and priority detection to make complaint management more organized and efficient.

## 2. Problem Being Solved

In many educational institutions, campus-related complaints are handled through informal communication, manual reporting or disconnected systems.

This can lead to:
- Delays in complaint resolution.
- Difficulty tracking complaint progress.
- Lack of proper responsibility and accountability.
- Difficulty identifying urgent complaints.
- Manual effort in assigning complaints to departments or maintenance staff.
- Limited visibility into overall campus maintenance activities.

CAMPORA aims to address these challenges through a centralized digital platform.

## 3. Project Objectives

1. Provide students with an easy way to report campus issues.
2. Maintain a centralized database of complaints.
3. Use AI to classify complaints and identify their priority.
4. Suggest the appropriate department for each complaint.
5. Help administrators assign complaints to maintenance staff.
6. Allow staff to update complaint progress.
7. Provide students with transparent complaint tracking.
8. Maintain a history of submitted complaints and their updates.

## 4. User Roles

CAMPORA will have three user roles within one application.

### 4.1 Student

Students can:
- Register and log in.
- Submit campus complaints.
- Add a title and description.
- Select building and room details.
- Upload supporting photographs.
- View complaint category and priority.
- Track complaint status.
- View previous complaints and their history.

### 4.2 Admin

Administrators can:
- Log in through authorized accounts.
- View and monitor campus complaints.
- Access complaint details.
- Review AI-generated classifications and priority.
- Review suggested departments.
- Assign complaints to maintenance staff.
- Monitor complaint progress.
- View analytics and complaint statistics.
- Manage maintenance staff information.

### 4.3 Maintenance Staff

Maintenance staff can:
- Log in through authorized accounts.
- View complaints assigned to them.
- Access complaint descriptions and photographs.
- View complaint priority and location.
- Update complaint status.
- Add remarks and resolution messages.
- View their assignment history.

## 5. Core Functional Modules

### 5.1 Authentication Module
- Student registration.
- Login and logout.
- Role-based access.
- Protected dashboards.

### 5.2 Complaint Management Module
- Complaint submission.
- Building and room information.
- Photo attachments.
- Complaint history.
- Complaint status tracking.

### 5.3 AI Intelligence Module
- Complaint classification using Gemini.
- Priority detection.
- Complaint summarization.
- Suggested department identification.

### 5.4 Assignment Module
- Admin reviews complaints.
- System suggests suitable staff based on department.
- Automatic or admin-confirmed assignment.
- Assignment tracking.

### 5.5 Status Management Module
- Submitted.
- Assigned.
- In Progress.
- Resolved.

### 5.6 Analytics Module
- Total complaints.
- Pending complaints.
- In-progress complaints.
- Resolved complaints.
- Category-wise complaint distribution.
- Priority-wise complaint distribution.

## 6. Main Complaint Workflow

1. Student logs into CAMPORA.
2. Student submits a complaint with relevant details.
3. Complaint information is stored in the database.
4. Gemini analyzes the complaint.
5. The system identifies its category, priority and suggested department.
6. Admin reviews the complaint and assignment recommendation.
7. Suitable maintenance staff are