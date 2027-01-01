export type RoleKey =
  | "founder"
  | "management"
  | "team_leader"
  | "team_member"
  | "intern";

export type ApprovalStatus = "Pending" | "Approved" | "Rejected";

export type RequestClassification = "Routine" | "Major";

export interface Employee {
  id: string; // e.g. emp-1
  employeeId: string; // Permanent: NVD-MONTH-YEAR-NAME(-01)
  name: string;
  email: string;
  role: RoleKey;
  designation: string;
  teamId: string;
  teamName: string;
  reportingManagerId: string | null;
  reportingManagerName: string;
  status: "Active" | "Invited" | "Inactive";
  joinedDate: string; // YYYY-MM-DD
  activeSessionDevice?: string;
  activeSessionAt?: string;
  avatarInitials: string;
  phone?: string;
  location?: string;
}

export interface Team {
  id: string;
  name: string;
  code: string;
  leaderId: string;
  leaderName: string;
  memberCount: number;
  activeProjects: number;
  focus: string;
}

export interface Project {
  id: string;
  code: string;
  name: string;
  description: string;
  objectives: string[];
  ownerId: string;
  ownerName: string;
  leaderId: string;
  leaderName: string;
  teamId: string;
  memberIds: string[];
  status: "Active" | "Planning" | "On Hold" | "Completed";
  progress: number;
  startDate: string;
  targetDate: string;
}

export type TaskStatus = "To Do" | "In Progress" | "In Review" | "Completed";

export interface Task {
  id: string;
  projectId: string;
  projectName: string;
  title: string;
  description: string;
  assigneeId: string;
  assigneeName: string;
  assignerName: string;
  priority: "Low" | "Medium" | "High";
  status: TaskStatus; // Never auto-changes to Overdue per PRD v1.2
  deadline: string; // YYYY-MM-DD
  progress: number;
  submissionNote?: string;
  submittedAt?: string;
}

export type ResourceType = "video" | "pdf" | "slides" | "link" | "document" | "quiz";

export interface CourseResource {
  id: string;
  title: string;
  type: ResourceType;
  durationOrSize: string;
  summary: string;
  completed?: boolean;
  url?: string; // Supports Google Drive / internal links
}

export interface CourseModule {
  id: string;
  number: number;
  title: string;
  summary: string;
  unlockNote?: string;
  resources: CourseResource[];
}

export type AssignmentStatus =
  | "Not Started"
  | "In Progress"
  | "Submitted"
  | "Under Review"
  | "Revision Required"
  | "Evaluated";

export interface CourseAssignment {
  id: string;
  courseId: string;
  title: string;
  moduleRef: string;
  description: string;
  instructions: string[];
  dueDate: string;
  maxMarks: number;
  awardedMarks?: number;
  status: AssignmentStatus;
  submittedAt?: string;
  submissionFile?: string;
  submissionNote?: string;
  feedback?: string;
}

export interface Course {
  id: string;
  code: string;
  title: string;
  category: string;
  instructor: string;
  instructorRole: string;
  duration: string;
  startDate: string;
  endDate: string;
  status: "Published" | "Draft" | "Archived";
  description: string;
  objectives: string[];
  prerequisites: string[];
  outcomes: string[];
  enrolledCount: number;
  completionRate: number;
  modules: CourseModule[];
  assignments: CourseAssignment[];
  assignedRoles: RoleKey[];
}

export interface WeeklyLearningReport {
  id: string;
  weekLabel: string;
  uploadedBy: string;
  uploadedAt: string;
  summary: string;
  completionAvg: number;
  activeLearners: number;
  flaggedItems: string;
  fileName: string;
}

export interface ApprovalItem {
  id: string;
  requestCode: string;
  title: string;
  category:
    | "Employee Account"
    | "Role / Permission Change"
    | "Offboarding"
    | "Finance Request"
    | "Policy Change"
    | "Project Access";
  classification: RequestClassification;
  requesterId: string;
  requesterName: string;
  requesterRole: RoleKey;
  targetEmployeeName?: string;
  assignedApproverRole: RoleKey;
  assignedApproverName: string;
  backupApproverName?: string;
  actedByName?: string;
  actedAuthority?: string;
  reason: string;
  details: string;
  status: ApprovalStatus; // Only 3 statuses per PRD v1.2
  createdAt: string;
  decidedAt?: string;
  decisionNote?: string;
}

export interface ApprovalPolicy {
  id: string;
  category: string;
  routineApprover: string;
  majorApprover: string;
  backupApprover: string;
  delegatedToManagement: boolean;
  notes: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  category: "Account" | "Approval" | "Learning" | "Project" | "Announcement" | "System";
  timestamp: string;
  read: boolean;
  href: string;
}

export interface DocumentVersion {
  version: string;
  updatedBy: string;
  updatedAt: string;
  changeNote: string;
  fileSize: string;
}

export interface CompanyDocument {
  id: string;
  title: string;
  category: "Policy" | "Project" | "Learning" | "Report" | "Agreement" | "Meeting" | "Template";
  accessLevel: "All Staff" | "Team Leaders+" | "Management+" | "Founder Only";
  currentVersion: string;
  fileType: string;
  fileSize: string;
  storageSource?: "Portal Private" | "Google Drive Link";
  externalUrl?: string;
  updatedBy: string;
  updatedAt: string;
  versions: DocumentVersion[];
}

export interface FinanceRecord {
  id: string;
  reference: string;
  employeeId?: string;
  employeeName?: string;
  category: "Salary / Stipend" | "Project Payout" | "Operations" | "Vendor";
  description: string;
  amount: number;
  currency: string;
  period: string;
  status: "Paid" | "Pending" | "Scheduled";
  date: string;
}

export interface Meeting {
  id: string;
  title: string;
  date: string;
  time: string;
  mode: string;
  organizer: string;
  participants: string[];
  agenda: string[];
  decisions?: string[];
  actionItems?: string[];
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  scope: "Company-wide" | "Team" | "Project";
  author: string;
  date: string;
  pinned?: boolean;
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  teamName: string;
  date: string;
  status: "Present" | "Late" | "Remote" | "Absent";
  checkIn: string;
  note?: string;
}

export interface PerformanceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  role: RoleKey;
  period: string;
  taskCompletion: number;
  quality: number;
  timeliness: number;
  learning: number;
  reviewerNote: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  actorRole: RoleKey;
  action: string;
  module: string;
  target: string;
  detail: string;
}

export interface ActivityEntry {
  id: string;
  timestamp: string;
  actor: string;
  summary: string;
  module: string;
  restricted?: boolean;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  type: "Deadline" | "Meeting" | "Learning" | "Company";
  detail: string;
}

export interface ChatMessage {
  id: string;
  channelType: "global" | "private";
  senderId: string;
  senderName: string;
  senderRole: RoleKey;
  recipientId?: string; // Required when channelType === "private"
  body: string;
  timestamp: string;
}
