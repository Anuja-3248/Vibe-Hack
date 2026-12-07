# CAMPORA
## Research and References

**Project:** Smart Campus Issue Intelligence  
**Status:** Initial Research Draft

---

## 1. Introduction

CAMPORA is designed to improve how campus complaints are submitted, managed, assigned and resolved.

The research for this project focuses on digital complaint management, role-based access, database security, cloud storage and AI-assisted text analysis.

The objective is to create a centralized platform where students can report campus issues and authorized staff can manage their resolution.

## 2. Problem Research

In a campus environment, students may need to report issues related to:

- Classroom and laboratory maintenance.
- Electrical and plumbing problems.
- Cleaning and sanitation.
- Furniture and infrastructure damage.
- Wi-Fi and other technical issues.

When complaints are handled through disconnected communication channels or manual processes, it can become difficult to maintain a centralized record, monitor progress and identify pending issues.

CAMPORA proposes a structured digital workflow in which complaints are recorded, categorized, assigned and tracked through a single application.

*Note: These are problem areas identified for the project. They are not presented as results of a formal campus-wide survey.*

## 3. Research on Existing Technologies

### 3.1 Digital Complaint Management

A digital complaint management workflow can organize reports using records, categories, priorities, assignments and status updates.

CAMPORA applies this approach through the following stages:

1. Student submits a complaint.
2. The system records the complaint.
3. AI assists with classification and prioritization.
4. Admin reviews the recommendation.
5. Admin confirms staff assignment.
6. Maintenance staff works on the issue.
7. Student tracks the updated status.

### 3.2 Role-Based Access Control

Different users require different permissions.

CAMPORA uses three roles:

- **Student:** Submit complaints and view their own complaint progress.
- **Admin:** Review complaints, manage assignments and monitor records.
- **Maintenance Staff:** View assigned complaints and update their progress.

Supabase Authentication and PostgreSQL Row Level Security provide the underlying authentication and database access-control capabilities.

### 3.3 Cloud Database and Storage

CAMPORA uses Supabase, which provides a PostgreSQL database and integrates authentication, storage and other backend services.

The database stores user profiles, complaints, assignments and issue updates.

Supabase Storage is used for complaint photographs. Access to these files must be controlled through appropriate storage policies.

### 3.4 AI-Assisted Complaint Analysis

Students may describe the same type of issue in different words.

For example:
- "The fan is not working."
- "There is no air circulation in the classroom."
- "The classroom ceiling fan has stopped."

An AI model can help understand these descriptions and suggest a common category, summary, priority and responsible department.

CAMPORA plans to use the Gemini API for this purpose.

AI recommendations will be reviewed by the admin where necessary. The AI will assist decision-making rather than independently make final administrative decisions.

---

## 4. Research-Based Design Decisions

| Research Area | CAMPORA Design Decision |
|---|---|
| Centralized complaint records | PostgreSQL database |
| Different user permissions | Role-based access and RLS |
| Secure user authentication | Supabase Auth |
| Complaint photographs | Supabase Storage |
| Complaint understanding | Gemini API |
| Complaint progress tracking | Status and update history |
| Staff assignment | Admin-confirmed assignment |
| Responsive interface | React and Tailwind CSS |

---

## 5. Security and Privacy Considerations

The application may contain personal information and photographs of campus issues. Therefore, security is an important part of the design.

The following practices are considered:

- Authenticate users before allowing protected actions.
- Restrict records according to user roles.
- Prevent students from accessing other students' private complaints.
- Restrict maintenance staff to authorized assignments.
- Protect uploaded photographs using storage access policies.
- Keep API secrets outside frontend code.
- Validate data before saving it.
- Test database access policies before deployment.

---

## 6. Limitations and Future Research

The initial version of CAMPORA focuses on complaint submission, AI-assisted classification, assignment and status tracking.

Further research and testing may explore:

- Automatic detection of duplicate complaints.
- Analytics for frequently reported campus issues.
- Performance under a large number of users.
- More advanced priority prediction.
- Live notifications and updates.
- Feedback-based evaluation of complaint resolution.

The accuracy of AI-generated categories and priorities will need to be tested using real or representative complaint examples.

---

## 7. References

The following official documentation was consulted while planning the technical architecture.

1. **React Documentation**  
   https://react.dev/learn

2. **Vite Documentation**  
   https://vite.dev/guide/

3. **Supabase Documentation — Database**  
   https://supabase.com/docs/guides/database/overview

4. **Supabase Documentation — Authentication**  
   https://supabase.com/docs/guides/auth

5. **Supabase Documentation — Row Level Security**  
   https://supabase.com/docs/guides/database/postgres/row-level-security

6. **Supabase Documentation — Storage Access Control**  
   https://supabase.com/docs/guides/storage/security/access-control

7. **Google AI for Developers — Gemini API**  
   https://ai.google.dev/gemini-api/docs

---

## 8. Conclusion

The research helped define the technical and functional direction of CAMPORA.

By combining a centralized database, role-based access, secure file storage and AI-assisted complaint analysis, the project aims to provide a structured way to manage campus issues.

The system will be developed in phases, with testing and security verification before deployment.

**End of Research Documentation**