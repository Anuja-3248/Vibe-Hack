# CAMPORA
## UI/UX Design Guidelines

**Project:** Smart Campus Issue Intelligence  
**Status:** Initial Design Draft

---

## 1. Design Vision

CAMPORA should have a modern, professional and premium interface.

The design should be:
- Clean and minimal.
- Easy to understand for first-time users.
- Consistent across all three dashboards.
- Responsive on desktop, tablet and mobile.
- Professional without unnecessary visual effects.

The interface should prioritize usability, readability and clear navigation.

## 2. Color Palette

The application will follow a deep navy, slate, teal and white color scheme.

| Purpose | Color |
|---|---|
| Primary background | Deep Navy `#0F172A` |
| Secondary background | Slate `#1E293B` |
| Primary accent | Teal `#0D9488` |
| Main text | White `#FFFFFF` |
| Secondary text | Slate `#94A3B8` |
| Page background | Light `#F8FAFC` |
| Borders | `#E2E8F0` |
| Success | `#16A34A` |
| Warning | `#F59E0B` |
| Error | `#DC2626` |

Colors should be used consistently. Avoid excessive gradients and bright accent colors.

## 3. Typography

**Preferred font:** Inter

Typography guidelines:
- Page headings should be clear and prominent.
- Section headings should have consistent hierarchy.
- Body text should remain readable.
- Labels and helper text should be smaller but legible.
- Avoid using too many font weights and sizes.

## 4. Layout and Navigation

### General Layout

Dashboards should use:
- A consistent sidebar for primary navigation.
- A top navigation bar for page title and user profile.
- A main content area for dashboard information.
- Cards and tables with consistent spacing.
- Clear page headings and section labels.

The sidebar should be collapsible or adapt appropriately on smaller screens.

### Navigation Principles

- Keep navigation simple.
- Use recognizable icons with text labels.
- Highlight the currently active page.
- Avoid overcrowding the sidebar.
- Keep important actions easy to find.

## 5. Landing Page

The landing page should introduce CAMPORA and explain its purpose.

Suggested sections:

1. **Hero Section**
   - CAMPORA branding.
   - Short headline explaining campus issue management.
   - Brief description.
   - Login and Get Started buttons.

2. **How It Works**
   - Submit an issue.
   - AI analyzes the complaint.
   - Admin assigns staff.
   - Track resolution.

3. **Key Features**
   - Smart complaint classification.
   - Centralized issue tracking.
   - Role-based dashboards.
   - Transparent status updates.

4. **Footer**
   - Project name.
   - Short description.
   - Relevant navigation links.

Keep the landing page concise and avoid unnecessary sections.

## 6. Authentication Pages

Login and registration pages should have a clean, simple layout.

### Login
- Email field.
- Password field.
- Login button.
- Link to registration.
- Clear validation and error messages.

### Student Registration
- Full name.
- Email.
- Password.
- Confirm password, if required.
- Register button.
- Link to login.

Admin and Maintenance Staff accounts must not be created through unrestricted public role selection.

## 7. Student Dashboard

The student dashboard should focus on complaint submission and tracking.

Suggested sections:
- Welcome message.
- Total complaints.
- Pending complaints.
- Resolved complaints.
- Submit New Complaint button.
- Recent complaints table.
- Complaint status indicators.

### Complaint Submission Form

Fields:
- Complaint title.
- Detailed description.
- Category, where applicable.
- Building.
- Room number, optional.
- Photograph upload, optional.

The AI-generated classification and priority should be displayed clearly after analysis, where appropriate.

## 8. Admin Dashboard

The admin dashboard should provide an overview of campus complaints.

Suggested sections:
- Total complaints.
- New complaints.
- High-priority complaints.
- In-progress complaints.
- Resolved complaints.
- Complaint management table.
- Assignment management.
- Staff overview.

Admins should be able to:
- Review complaint details.
- Review AI recommendations.
- Confirm or change suggested departments.
- Assign maintenance staff.
- Monitor complaint progress.

## 9. Maintenance Staff Dashboard

The maintenance dashboard should focus on assigned work.

Suggested sections:
- Assigned complaints.
- Pending tasks.
- In-progress tasks.
- Completed tasks.
- Complaint details.
- Status update actions.

Staff should be able to:
- View assigned complaints.
- View descriptions and photographs.
- Update work status.
- Add progress messages.

## 10. Status Design

Complaint statuses should be visually distinguishable.

| Status | Suggested Appearance |
|---|---|
| Submitted | Blue |
| Assigned | Purple |
| In Progress | Amber |
| Resolved | Green |

Use small, readable status badges.

## 11. Components and UI Elements

Create reusable components wherever possible:

- Sidebar.
- Top navigation.
- Dashboard cards.
- Buttons.
- Form inputs.
- Dropdowns.
- Status badges.
- Complaint tables.
- Modal dialogs.
- Empty states.
- Loading indicators.
- Error messages.
- Confirmation dialogs.

Components should have consistent styling and behavior.

## 12. Interaction and Feedback

The application should provide clear feedback for user actions.

Examples:
- Success message after complaint submission.
- Validation messages for incorrect inputs.
- Loading indicators during AI analysis.
- Confirmation before important actions.
- Clear error messages when an operation fails.
- Empty-state guidance when no complaints exist.

Avoid unnecessary animations. Use subtle transitions only where they improve usability.

## 13. Responsive Design

The interface must adapt to:
- Desktop screens.
- Tablets.
- Mobile phones.

On smaller screens:
- Sidebar should become a mobile-friendly navigation menu.
- Tables should remain usable through responsive layouts or horizontal scrolling.
- Forms should use available screen width.
- Buttons and controls should be easy to tap.

## 14. Design Restrictions

Avoid:
- Excessive gradients.
- Glassmorphism.
- Overuse of shadows.
- Too many colors.
- Unnecessary animations.
- Cluttered dashboards.
- Oversized headings.
- Generic template-like layouts.
- Decorative elements that reduce readability.

## 15. Overall Design Goal

CAMPORA should feel like a polished, trustworthy and practical campus-management product.

All pages should follow a consistent design system while keeping the needs of students, administrators and maintenance staff at the center.

**End of UI/UX Design Documentation**