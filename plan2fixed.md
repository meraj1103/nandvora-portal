NANDVORA

INTERNAL COMPANY MANAGEMENT PORTAL

Product Requirements Document (PRD) — Version 1.2

Document Status: Updated Development Baseline
Version: 1.2
Previous Version: 1.1
Product Type: Private Internal Company Management Portal
Company: NANDVORA

---

1. PROJECT OVERVIEW

NANDVORA is an internal company management platform designed to centralize employee management, project operations, task management, learning and development, company records, approvals and organizational activities.

The platform will operate through a hierarchical permission system.

Organizational Hierarchy

1. Founder
2. Management
3. Team Leader
4. Team Members / Interns

Team Members and Interns will appear at the same organizational level but may have different permissions and responsibilities.

Main Objectives

- Centralized company management.
- Role-based access control.
- Project and task management.
- Internal Learning Centre.
- Employee account management.
- Hierarchical request and approval system.
- Secure company document management.
- Attendance and performance tracking.
- Finance and payout management.
- Company-wide reporting.

The platform is strictly internal.

There will be no public registration, public employee signup or client login.

---

2. USER ROLES AND PERMISSIONS

2.1 Founder

The Founder has the highest authority within NANDVORA.

Responsibilities:

- Complete company-level access.
- Final authority over roles and permissions.
- Approval of Management-level requests requiring Founder authorization.
- Company-wide employee visibility.
- Full finance access.
- Approval policy configuration.
- Access to weekly uploaded learning reports.
- Company-level monitoring and oversight.
- Management of important company settings.

2.2 Management

Management is responsible for company operations and authorized administrative activities.

Responsibilities:

- Create and activate employee accounts directly.
- Manage authorized employee records.
- Manage projects and company operations.
- Create and manage Learning Centre courses without code changes.
- View learning progress.
- Prepare and upload weekly learning reports.
- Manage authorized finance information.
- Approve Team Leader requests.
- Request Founder approval for changes requiring Founder authority.
- Manage authorized company settings.

Management does not require Founder approval for routine employee account creation.

Founder receives notifications and can view:

- Employee details.
- Account creator's name.
- Account creation date.
- Relevant account-creation request details.
- Decisions made by Management.

2.3 Team Leader

Team Leaders manage their assigned teams and projects.

Responsibilities:

- Monitor assigned Team Members and Interns.
- Distribute and manage tasks.
- Monitor learning progress.
- Handle routine team-level requests.
- Approve requests within their authority.
- Ask Management when a matter requires higher authorization.
- Recommend employee offboarding.
- Maintain team progress information.

Team Leaders do not have unrestricted company-level administrative access.

2.4 Team Members

Responsibilities:

- Access assigned projects.
- View assigned tasks.
- Update task progress.
- Submit completed work where applicable.
- Access assigned learning courses.
- View personal learning progress.
- View their own payout records.
- Submit permitted requests.

2.5 Interns

Interns have access to assigned learning and supervised work.

Responsibilities:

- Access assigned courses.
- Complete learning activities.
- Submit assignments.
- Access assigned tasks.
- View personal learning progress.
- View their own payout records.

---

3. RBAC — ROLE-BASED ACCESS CONTROL

The platform must implement server-side role-based permissions.

Hiding a button or menu item is not sufficient security.

All permissions must be enforced through backend and database authorization.

Finance Access

Role| Finance Access
Founder| Full company finance
Management| Authorized company finance
Team Leader| Permitted finance information for assigned team
Team Member| Own payout records only
Intern| Own payout records only

Role and Permission Changes

- Team Leader requests → Management approval.
- Management requests → Founder approval.
- Founder → Final authority.

Promotions, designation changes, sensitive roles and permission changes must follow this hierarchy.

---

4. EMPLOYEE ACCOUNT CREATION

4.1 Account Creation Authority

Founder

Can create employee accounts directly.

Management

Can create and activate employee accounts directly without Founder approval.

Founder receives a notification and can view the employee information and Management member responsible for creation.

Team Leader

Cannot directly create employee accounts.

The Team Leader must submit an account-creation request to Management.

Management reviews and makes the final decision.

Founder receives notification of the decision and can view:

- Request details.
- Employee information.
- Requesting Team Leader.
- Approving Management member.
- Decision date and time.

Team Members / Interns

Cannot create employee accounts.

4.2 Employee Invitation System

New employees must receive an email invitation.

Workflow:

1. Authorized person creates the account.
2. System generates a secure activation invitation.
3. Employee receives an email.
4. Employee opens the activation link.
5. Employee sets their own password.
6. Account becomes active.

Temporary passwords must not be shared manually.

Invitation links must be secure, time-limited and single-use.

The email provider will be selected by the technical team.

---

5. EMPLOYEE ID SYSTEM

The approved employee ID format is:

NVD-MONTH-YEAR-EMPLOYEE_NAME

Examples:

- NVD-DEC-2026-OM
- NVD-JAN-2027-RAHUL
- NVD-FEB-2027-ANIRUDHA

Format Explanation

- NVD = NANDVORA.
- MONTH = Employee joining month.
- YEAR = Employee joining year.
- EMPLOYEE_NAME = Employee's name.

If duplicate employee names occur, a unique numerical suffix must be added.

Example:

NVD-DEC-2026-OM-01

Employee IDs must remain permanent.

Employee roles and designations must be stored separately from Employee IDs.

A promotion or designation change must never require changing the Employee ID.

---

6. LOGIN AND SESSION MANAGEMENT

The approved login policy is:

One active device/session per employee.

Rules:

1. An employee can have only one active login session.
2. If the employee logs in on another device, the previous session must be terminated.
3. Founder and authorized Management can revoke access.
4. Account deactivation must automatically revoke all active sessions.
5. Session records must be maintained securely.

The technical team must implement appropriate session invalidation and security controls.

---

7. EMPLOYEE OFFBOARDING

Offboarding decisions will be handled by Team Leaders and Management.

Workflow

1. Team Leader identifies an offboarding requirement and raises a recommendation/request.
2. Management reviews the situation.
3. Management makes the final offboarding decision.
4. Founder receives notification.
5. Founder can view the employee details, reason and Management decision.

After Approval

The system must:

- Deactivate the employee login.
- Revoke all active sessions.
- Reassign active tasks.
- Reassign project responsibilities.
- Reassign pending approval responsibilities where applicable.
- Preserve employee documents and work history.
- Change employee status to Inactive.

Historical records must remain available to authorized users.

---

8. APPROVAL SYSTEM

The approval system will be centralized in the Approval Centre.

8.1 Approval Hierarchy

- Team Member / Intern → Team Leader.
- Team Leader → Management.
- Management → Founder.
- Founder → Final authority.

8.2 Routine and Major Requests

Routine requests can be approved by the lower authorized authority.

Major or sensitive requests require higher-level authorization.

Founder will define the applicable approval policies.

Important Escalation Rule

There will be no mandatory request-forwarding workflow.

Example:

- A Team Member asks the Team Leader.
- If the Team Leader considers the matter sensitive, the Team Leader consults or seeks authorization from Management.
- If Management considers it highly sensitive, Management seeks authorization from Founder.

The appropriate authorized person makes the decision.

8.3 Backup Approvers

Backup approvers will be declared later by Founder/authorized authority.

Requirements:

- Backup approvers must have explicitly assigned authority.
- Backup assignments must be configurable.
- Delegated decisions must be recorded.
- Audit records must identify the actual approver and the authority under which they acted.

8.4 Approval Statuses

Only three statuses will be used:

1. Pending
2. Approved
3. Rejected

No additional approval statuses such as Cancelled, Superseded or Changes Requested are required in the approved status model.

8.5 Approval Centre — Screen

The Approval Centre will have exactly two main tabs:

Tab 1 — Requests

Contains submitted requests and their status.

Users can:

- View their submitted requests.
- View request details.
- Check Pending, Approved or Rejected status.
- Review relevant decision information.

Tab 2 — All Approvals

For authorized approvers.

Contains:

- Requests received.
- Pending requests.
- Approved requests.
- Rejected requests.
- Requester's name.
- Request details and reason.
- Approver's name.
- Decision date and time.

Only authorized users can perform approval actions.

8.6 Task Approval Exclusion

There will be no separate task approval workflow in the Approval Centre.

Task responsibilities and completion decisions will be managed through the company's task operations and meetings.

---

9. APPROVAL POLICY MANAGEMENT

Approval policies must be configurable through the portal.

Founder must be able to manage approval rules through the Admin Panel without requiring code changes.

Management may manage only those policy settings explicitly delegated to it.

The system must support configurable:

- Request categories.
- Approval authority.
- Routine versus major classifications.
- Backup approvers.
- Permission boundaries.

Changes to sensitive approval policies must follow the established authorization hierarchy.

---

10. LEARNING CENTRE

Learning Centre will be an important internal learning and development module.

10.1 Learning Centre Structure

The Learning Centre landing page displays available projects/courses.

When a user opens a learning project, three main tabs must be displayed:

1. Course Details
2. Course Content
3. Assignments

10.2 Course Management

Founder and authorized Management must be able to create and manage courses without code changes.

The portal must support:

- Create courses.
- Edit course details.
- Add modules.
- Add learning materials.
- Upload resources.
- Add assignments.
- Set deadlines.
- Publish/unpublish courses.
- Archive courses.
- Manage course access.

10.3 Course Enrolment and Progress

The database must maintain:

- Employee enrolments.
- Assigned courses.
- Lesson completion.
- Course completion percentage.
- Assignment progress.
- Submission information.

10.4 Learning Monitoring Permissions

Team Member / Intern

Can view their own courses and learning progress.

Team Leader

Can monitor detailed learning progress for assigned Members and Interns.

Team Leaders maintain progress information and provide updates to Management.

Management

Can:

- View learning progress.
- Request progress updates from Team Leaders.
- Prepare weekly learning reports.
- Upload weekly reports.

Founder

Can view only the weekly uploaded learning reports.

Founder will not have routine detailed individual learning-progress access through the Learning Centre.

10.5 Weekly Learning Reports

Workflow:

1. Team Leader monitors learning progress.
2. Team Leader maintains team progress information.
3. Management views progress or requests an update.
4. Management prepares the weekly report.
5. Management uploads the report.
6. Founder can access the uploaded weekly reports.

---

11. PROJECT AND TASK MANAGEMENT

The platform will support:

- Project directory.
- Project details.
- Project assignments.
- Team allocation.
- Task creation.
- Task assignment.
- Task deadlines.
- Task progress.
- Task submission where applicable.
- Project reporting.

Task Deadline Rules

- Team Leader or Management can extend task deadlines within their authority.
- When the deadline passes, the task displays an Overdue label.
- The task's existing status does not automatically change.
- An authorized deadline extension must update the displayed deadline.
- The Overdue label disappears when the extended deadline is in the future.

There will be no automatic task-status transition to Overdue.

Task Communication

Task-related discussions will be handled in meetings.

A separate task comments/discussion module is not required in the current scope.

Task Approval

A separate task approval option is not required.

---

12. DOCUMENT MANAGEMENT

The Document Repository must support document version history.

Requirements:

- Every document update creates a new version.
- Previous versions remain accessible to authorized users.
- Show uploader/modifier information.
- Record update date and time.
- Allow authorized users to restore previous versions.
- Apply secure file access permissions.

---

13. LEAVE AND HOLIDAY MANAGEMENT

Status: Visible but Locked for Now

The Leave and Holiday Management feature will appear in the portal interface.

When users open it, the system must display:

"Locked for Now"

This module is reserved for future development.

Current MVP requirements:

- Visible navigation or feature entry.
- Locked feature page.
- No active leave requests.
- No active leave-balance processing.
- No leave approval workflow.
- No functional leave-management backend in the MVP.

The feature may be activated in a future phase.

---

14. NOTIFICATIONS

The platform must support important internal notifications, including:

- Employee account creation.
- Employee invitations.
- Account activation.
- Request submission.
- Approval decisions.
- Important company announcements.
- Relevant project updates.
- Learning report uploads.
- Important administrative events.

The final notification interface and navigation placement will be decided by the building team.

Avoid duplicate navigation items and prioritize a clean user experience.

---

15. DATABASE REQUIREMENTS

The database must support the active MVP features.

The technical team will finalize the exact database schema.

Required Database Entities

The existing PRD v1.1 schema remains the starting point, including:

- Employees
- User Accounts
- Roles
- Permissions
- Role Permissions
- Employee Roles
- Teams
- Team Members
- Projects
- Project Members
- Tasks
- Task Submissions
- Courses
- Course Modules
- Course Resources
- Assignments
- Assignment Submissions
- Attendance
- Performance Records
- Finance Records
- Documents
- Meetings
- Meeting Participants
- Requests
- Approval Requests
- Approval History
- Notifications
- Announcements
- Activity Logs
- Audit Logs

Additional Required MVP Data Structures

The technical team must account for:

1. Employee Invitations
2. Login Sessions
3. Course Enrolments
4. Course Progress
5. Document Versions
6. Approval Policies

The final table names and relationships are subject to technical design.

Excluded or Deferred Database Features

- Task Comments: Not required.
- Leave Balances: Future locked feature.
- Holiday Management: Future locked feature.

Only active MVP features require functional backend and database implementation.

---

16. SECURITY REQUIREMENTS

Security is mandatory.

The system must implement:

- No public registration.
- Authentication on all internal routes.
- Role-based access control.
- Assignment-based access restrictions.
- Backend permission enforcement.
- Secure employee invitations.
- Secure password reset.
- Single active session policy.
- Session revocation.
- Private file storage.
- Secure file upload validation.
- Restricted finance access.
- Restricted employee information access.
- Audit logs.
- Backup and recovery procedures.
- No secret API keys in frontend code.
- Protection against unauthorized approval actions.
- Prevention of self-approval where applicable.

If Supabase is selected, Row Level Security and Storage access policies must be properly implemented and tested.

---

17. TECHNOLOGY STACK

Status: Pending Technical Team Decision

The technology stack has not been finalized.

The technical team will evaluate and select:

- Frontend framework.
- Backend architecture.
- Database.
- Authentication provider.
- File storage.
- Hosting and deployment.
- Email delivery provider.
- Background processing requirements.

The selected architecture must support:

- Security.
- Scalability.
- Maintainability.
- Role-based authorization.
- Configurable company operations.
- Future feature expansion.

The PRD v1.1 stack suggestions may be evaluated but are not mandatory decisions.

Email Provider

Status: Pending Technical Team Decision

The email service must support:

- Employee invitations.
- Account activation.
- Password reset.
- Important transactional notifications.

Possible providers may be evaluated by the technical team.

Background Processing

Automatic task-status changes are not required.

The Overdue label is determined from the task deadline without changing the task's underlying status.

The technical team may decide whether any other background processing is necessary.

---

18. REVISED DEVELOPMENT ROADMAP

The approved development sequence is:

Phase 1 — Authentication and Employee Accounts

- Login.
- Account creation.
- Employee invitations.
- Account activation.
- Password setup.
- Single active session.
- Employee IDs.
- Account security.

Phase 2 — Roles, Permissions and Approval System

- Role-based access control.
- Permission management.
- Approval hierarchy.
- Approval Centre.
- Requests tab.
- All Approvals tab.
- Approval policies.
- Backup approver configuration.

Phase 3 — Notifications

- Notification system.
- Approval notifications.
- Account notifications.
- Company notifications.
- Relevant operational notifications.

Phase 4 — Employee and Team Management

- Employee directory.
- Employee profiles.
- Company hierarchy.
- Team management.
- Role management.
- Employee offboarding.
- Employee records.

Phase 5 — Projects and Tasks

- Project directory.
- Project details.
- Team allocation.
- Task management.
- Task assignment.
- Task deadlines.
- Overdue labels.
- Project reporting.

Phase 6 — Learning Centre

- Learning Centre.
- Course management.
- Course details.
- Course content.
- Assignments.
- Course enrolment.
- Learning progress.
- Weekly reporting.

Phase 7 — Remaining Company Operations

- Attendance.
- Performance.
- Finance.
- Document Repository.
- Document version history.
- Meetings.
- Announcements.
- Calendar.
- Activity Centre.
- Other authorized company operations.

Locked future modules may appear in the UI without active functionality.

Phase 8 — Testing and Deployment

- Functional testing.
- Permission testing.
- Authentication testing.
- Security testing.
- Database testing.
- File access testing.
- Responsive UI testing.
- Performance testing.
- Deployment.
- Final handover.

---

19. REVISED SCREEN INVENTORY

The original 35-screen inventory is updated.

Screen 21 (Review & Approval) is removed.

Screen 33 (Requests & Approvals) is merged into the Approval Centre.

The following is the revised provisional numbering:

No.| Screen
1| Login
2| Forgot Password
3| Account Activation
4| Employee Profile
5| Personal Settings
6| Main Dashboard
7| Notifications Centre
8| Company Calendar
9| Announcements
10| Activity Centre
11| Team Directory
12| Employee Details
13| Company Hierarchy
14| Roles and Permissions
15| Employee Management
16| Project Directory
17| Project Details
18| Task Board
19| Task Details
20| Task Submission
21| Project Reports
22| Learning Centre — Project Directory
23| Learning Project — Course Details
24| Learning Project — Course Content
25| Learning Project — Assignments
26| Assignment Details, Submission and Evaluation
27| Attendance Management
28| Performance Management
29| Finance and Earnings
30| Document Repository
31| Meetings Management
32| Admin Settings and Audit Logs
33| Approval Centre

Approval Centre Structure

Screen 33 will contain only:

- Requests
- All Approvals

Task approval functionality will not be included.

Important Numbering Note

The original Screen 32 — Meetings Management is retained. It moves to Screen 31 in the revised numbering because of the removed and merged screens.

The building team must use the revised numbering consistently across documentation and implementation.

---

20. UI AND DESIGN REQUIREMENTS

The previously selected visual direction remains:

Espresso & Caramel — Dark Premium Enterprise SaaS

Colour Palette

- Espresso: #2B1D16
- Dark Espresso: #1D1511
- Mocha: #3A2A21
- Caramel: #C68B59
- Light Caramel: #D9AA7C
- Cream: #F5EDE3
- Muted Cream: #C6B8AA
- Border Brown: #514035

Design Principles

- Professional.
- Modern.
- Minimal.
- Premium.
- Responsive.
- Easy to navigate.
- Consistent across all modules.

Status colours and final notification navigation placement will be decided by the building/design team.

Avoid duplicate navigation items.

---

21. DECISIONS RESERVED FOR THE BUILDING / TECHNICAL TEAM

The following are not locked technical decisions:

1. Final technology stack.
2. Database architecture and exact schema.
3. Email provider.
4. Hosting and deployment architecture.
5. Detailed implementation of session security.
6. Final status colours.
7. Notification navigation placement.
8. Detailed UI component choices.
9. Final logo and typography.
10. Background processing architecture.
11. Final database relationships and indexing.
12. Detailed backup and recovery implementation.

The technical team must document its recommendations and explain important architectural decisions before implementation.

Business rules already confirmed in this PRD must not be changed without discussion and authorization.

---

22. CHANGELOG

Version 1.0

Initial NANDVORA internal portal planning document.

Version 1.1

Introduced the expanded portal structure, employee hierarchy, Learning Centre, approval system, database proposal, security requirements and development roadmap.

Version 1.2

Major updates based on building-team feedback and Founder decisions:

- Corrected RBAC and approval hierarchy.
- Clarified Management's direct employee account creation authority.
- Added Founder visibility and notifications for Management account creation.
- Clarified Team Leader account-creation requests.
- Finalized role and permission change hierarchy.
- Finalized finance visibility.
- Introduced routine and major request classification.
- Defined configurable backup approvers.
- Standardized approval statuses to Pending, Approved and Rejected.
- Consolidated Requests & Approvals into the Approval Centre.
- Removed Screen 21 — Review & Approval.
- Removed Screen 33 — Requests & Approvals as a separate screen.
- Retained only Requests and All Approvals tabs in the Approval Centre.
- Excluded task approval functionality.
- Finalized permanent employee ID format.
- Added employee offboarding workflow.
- Added employee invitation requirements.
- Finalized single active session policy.
- Clarified Learning Centre monitoring and weekly reporting responsibilities.
- Confirmed Leave and Holiday Management as visible but locked.
- Excluded task comments.
- Added document version history.
- Added configurable approval policy requirements.
- Enabled course creation and management by authorized Founder and Management users without code changes.
- Kept email provider and technology stack open for technical review.
- Clarified manual deadline extension and Overdue label behaviour.
- Added missing MVP database requirements.
- Adopted revised development roadmap.
- Assigned UI design details to the building team.
- Corrected screen numbering.
- Added documentation formatting requirements.

---

23. FINAL DEVELOPMENT INSTRUCTIONS

This PRD v1.2 is the updated business and functional baseline for NANDVORA.

The building team must:

1. Review the complete document.
2. Understand all confirmed business rules.
3. Identify technical dependencies.
4. Propose the final technical architecture.
5. Identify any implementation risks or contradictions.
6. Finalize essential technical decisions before starting the relevant development phases.
7. Keep future locked features separate from active MVP functionality.
8. Maintain consistent role-based security across the entire platform.
9. Avoid adding unapproved features or changing confirmed workflows without discussion.
10. Document implementation progress and important technical decisions.

The objective is to build a secure, scalable and professionally structured internal company management platform for NANDVORA.

Document Owner: NANDVORA Founder
Document Version: PRD v1.2