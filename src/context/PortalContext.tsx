"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  INITIAL_ACTIVITY,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_APPROVALS,
  INITIAL_ATTENDANCE,
  INITIAL_AUDIT_LOGS,
  INITIAL_CALENDAR,
  INITIAL_CHAT_MESSAGES,
  INITIAL_COURSES,
  INITIAL_DOCUMENTS,
  INITIAL_EMPLOYEES,
  INITIAL_FINANCE,
  INITIAL_MEETINGS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PERFORMANCE,
  INITIAL_POLICIES,
  INITIAL_PROJECTS,
  INITIAL_TASKS,
  INITIAL_TEAMS,
  INITIAL_WEEKLY_REPORTS,
} from "@/lib/seed";
import {
  ActivityEntry,
  Announcement,
  ApprovalItem,
  ApprovalPolicy,
  ApprovalStatus,
  AssignmentStatus,
  AttendanceRecord,
  AuditLogEntry,
  CalendarEvent,
  ChatMessage,
  CompanyDocument,
  Course,
  CourseModule,
  Employee,
  FinanceRecord,
  Meeting,
  NotificationItem,
  PerformanceRecord,
  Project,
  RoleKey,
  Task,
  TaskStatus,
  Team,
  WeeklyLearningReport,
} from "@/lib/types";
import { generateEmployeeId } from "@/lib/utils";
import { ROLE_LABELS, getApprovalTarget } from "@/lib/rbac";

export type PortalTheme = "espresso" | "parchment" | "slate" | "forest";

export const PORTAL_THEMES: Array<{
  id: PortalTheme;
  name: string;
  mode: "Dark" | "Light";
  description: string;
  swatches: [string, string, string];
}> = [
  {
    id: "espresso",
    name: "Espresso & Caramel",
    mode: "Dark",
    description: "Warm dark baseline specified in PRD v1.2.",
    swatches: ["#2B1D16", "#3A2A21", "#C68B59"],
  },
  {
    id: "parchment",
    name: "Warm Parchment",
    mode: "Light",
    description: "Airy daylight editorial palette inspired by classic LMS portals.",
    swatches: ["#F6F2EC", "#FFFFFF", "#A86A3A"],
  },
  {
    id: "slate",
    name: "Slate & Sage",
    mode: "Dark",
    description: "Calm low-contrast charcoal paired with muted sage accents.",
    swatches: ["#171C21", "#20272E", "#7FA98B"],
  },
  {
    id: "forest",
    name: "Ivory & Forest",
    mode: "Light",
    description: "Crisp neutral light workspace with deep forest green accents.",
    swatches: ["#F3F5F2", "#FFFFFF", "#2C5E4A"],
  },
];

interface PortalState {
  isAuthenticated: boolean;
  companyTheme: PortalTheme;
  currentUserId: string;
  activeSessionToken: string;
  employees: Employee[];
  teams: Team[];
  projects: Project[];
  tasks: Task[];
  courses: Course[];
  weeklyReports: WeeklyLearningReport[];
  approvals: ApprovalItem[];
  policies: ApprovalPolicy[];
  notifications: NotificationItem[];
  documents: CompanyDocument[];
  finance: FinanceRecord[];
  meetings: Meeting[];
  announcements: Announcement[];
  attendance: AttendanceRecord[];
  performance: PerformanceRecord[];
  auditLogs: AuditLogEntry[];
  activity: ActivityEntry[];
  calendar: CalendarEvent[];
  chatMessages: ChatMessage[];
}

const DEFAULT_STATE: PortalState = {
  isAuthenticated: false,
  companyTheme: "espresso",
  currentUserId: "emp-om",
  activeSessionToken: "NVD-SES-891A",
  employees: INITIAL_EMPLOYEES,
  teams: INITIAL_TEAMS,
  projects: INITIAL_PROJECTS,
  tasks: INITIAL_TASKS,
  courses: INITIAL_COURSES,
  weeklyReports: INITIAL_WEEKLY_REPORTS,
  approvals: INITIAL_APPROVALS,
  policies: INITIAL_POLICIES,
  notifications: INITIAL_NOTIFICATIONS,
  documents: INITIAL_DOCUMENTS,
  finance: INITIAL_FINANCE,
  meetings: INITIAL_MEETINGS,
  announcements: INITIAL_ANNOUNCEMENTS,
  attendance: INITIAL_ATTENDANCE,
  performance: INITIAL_PERFORMANCE,
  auditLogs: INITIAL_AUDIT_LOGS,
  activity: INITIAL_ACTIVITY,
  calendar: INITIAL_CALENDAR,
  chatMessages: INITIAL_CHAT_MESSAGES,
};

interface PortalContextValue extends PortalState {
  currentUser: Employee;
  hydrated: boolean;
  unreadNotifications: number;
  pendingApprovalsCount: number;
  loginAs: (employeeId: string, deviceLabel?: string) => void;
  logout: () => void;
  switchRolePreview: (role: RoleKey) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  createEmployeeDirect: (input: {
    name: string;
    email: string;
    role: RoleKey;
    designation: string;
    teamId: string;
    joinedDate: string;
  }) => { employee: Employee; inviteLink: string };
  requestEmployeeAccount: (input: {
    name: string;
    email: string;
    role: RoleKey;
    designation: string;
    teamId: string;
    reason: string;
  }) => void;
  activateEmployee: (employeeId: string) => void;
  revokeEmployeeSession: (employeeId: string) => void;
  submitApprovalRequest: (input: {
    title: string;
    category: ApprovalItem["category"];
    classification: ApprovalItem["classification"];
    reason: string;
    details: string;
    targetEmployeeName?: string;
  }) => void;
  decideApproval: (
    id: string,
    decision: Exclude<ApprovalStatus, "Pending">,
    note: string
  ) => void;
  recommendOffboarding: (employeeId: string, reason: string) => void;
  offboardEmployeeDirect: (employeeId: string, reason: string) => void;
  updateTaskDeadline: (taskId: string, newDeadline: string) => void;
  updateTaskStatus: (taskId: string, status: TaskStatus, progress?: number) => void;
  submitTaskWork: (taskId: string, note: string) => void;
  createTask: (input: {
    projectId: string;
    title: string;
    description: string;
    assigneeId: string;
    priority: Task["priority"];
    deadline: string;
  }) => void;
  toggleResourceCompletion: (courseId: string, moduleId: string, resourceId: string) => void;
  createCourse: (input: {
    code: string;
    title: string;
    category: string;
    duration: string;
    description: string;
  }) => Course;
  addCourseModule: (courseId: string, title: string, summary: string) => void;
  deleteCourseModule: (courseId: string, moduleId: string) => void;
  moveCourseModule: (courseId: string, moduleId: string, direction: "up" | "down") => void;
  addCourseResource: (
    courseId: string,
    moduleId: string,
    title: string,
    type: CourseModule["resources"][number]["type"],
    durationOrSize: string,
    summary: string,
    url?: string
  ) => void;
  deleteCourseResource: (courseId: string, moduleId: string, resourceId: string) => void;
  addCourseAssignment: (
    courseId: string,
    input: {
      title: string;
      moduleRef: string;
      description: string;
      instructions: string[];
      dueDate: string;
      maxMarks: number;
    }
  ) => void;
  updateEmployeeProfile: (employeeId: string, patch: { phone?: string; location?: string }) => void;
  updateEmployeeRoleOrTeam: (
    employeeId: string,
    patch: { role: RoleKey; designation: string; teamId: string }
  ) => { mode: "updated" | "requested" };
  createProject: (input: {
    name: string;
    code: string;
    description: string;
    objectives: string[];
    teamId: string;
    targetDate: string;
  }) => void;
  createDocument: (input: {
    title: string;
    category: CompanyDocument["category"];
    accessLevel: CompanyDocument["accessLevel"];
    fileType: string;
    fileSize: string;
    storageSource: "Portal Private" | "Google Drive Link";
    externalUrl?: string;
    changeNote: string;
  }) => void;
  submitAssignment: (courseId: string, assignmentId: string, note: string, fileName: string) => void;
  evaluateAssignment: (
    courseId: string,
    assignmentId: string,
    marks: number,
    feedback: string,
    status: AssignmentStatus
  ) => void;
  uploadWeeklyReport: (input: {
    weekLabel: string;
    summary: string;
    completionAvg: number;
    activeLearners: number;
    flaggedItems: string;
    fileName: string;
  }) => void;
  restoreDocumentVersion: (docId: string, version: string) => void;
  addDocumentVersion: (docId: string, changeNote: string, fileSize: string) => void;
  updatePolicyBackup: (policyId: string, backupApprover: string) => void;
  postAnnouncement: (title: string, body: string, scope: Announcement["scope"]) => void;
  sendChatMessage: (input: {
    channelType: "global" | "private";
    recipientId?: string;
    body: string;
  }) => void;
  deleteChatMessage: (id: string) => void;
  setCompanyTheme: (theme: PortalTheme) => void;
  resetDemoData: () => void;
}

const STORAGE_KEY = "nandvora_portal_v13_team";

const PortalContext = createContext<PortalContextValue | null>(null);

function nowStamp(): string {
  const d = new Date();
  return `${d.toISOString().slice(0, 10)} ${d.toTimeString().slice(0, 5)}`;
}

export function PortalProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PortalState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PortalState>;
        setState((prev) => ({ ...prev, ...parsed }));
      }
    } catch {
      // ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.dataset.theme = state.companyTheme || "espresso";
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state, hydrated]);

  const currentUser = useMemo(() => {
    return (
      state.employees.find((e) => e.id === state.currentUserId) ||
      state.employees[0]
    );
  }, [state.employees, state.currentUserId]);

  const unreadNotifications = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications]
  );

  const pendingApprovalsCount = useMemo(
    () => state.approvals.filter((a) => a.status === "Pending").length,
    [state.approvals]
  );

  const addAudit = (
    prev: PortalState,
    action: string,
    module: string,
    target: string,
    detail: string
  ): AuditLogEntry[] => {
    const actor =
      prev.employees.find((e) => e.id === prev.currentUserId) || prev.employees[0];
    return [
      {
        id: `aud-${Date.now()}`,
        timestamp: nowStamp(),
        actor: actor.name,
        actorRole: actor.role,
        action,
        module,
        target,
        detail,
      },
      ...prev.auditLogs,
    ];
  };

  const addNotification = (
    prev: PortalState,
    title: string,
    message: string,
    category: NotificationItem["category"],
    href: string
  ): NotificationItem[] => {
    return [
      {
        id: `not-${Date.now()}-${Math.floor(Math.random() * 100)}`,
        title,
        message,
        category,
        timestamp: "Just now",
        read: false,
        href,
      },
      ...prev.notifications,
    ];
  };

  const value: PortalContextValue = {
    ...state,
    currentUser,
    hydrated,
    unreadNotifications,
    pendingApprovalsCount,

    loginAs: (employeeId, deviceLabel) => {
      const token = `NVD-SES-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
      setState((prev) => {
        const target = prev.employees.find((e) => e.id === employeeId);
        if (!target || target.status === "Inactive") return prev;
        return {
          ...prev,
          isAuthenticated: true,
          currentUserId: employeeId,
          activeSessionToken: token,
          employees: prev.employees.map((e) =>
            e.id === employeeId
              ? {
                  ...e,
                  activeSessionDevice: deviceLabel || "Web Browser · Active Session",
                  activeSessionAt: nowStamp(),
                }
              : e
          ),
          auditLogs: addAudit(
            prev,
            "SESSION_STARTED",
            "Auth",
            target.employeeId,
            `Single active session started (${token}); previous device session revoked.`
          ),
        };
      });
    },

    logout: () => {
      setState((prev) => ({
        ...prev,
        isAuthenticated: false,
        auditLogs: addAudit(
          prev,
          "SESSION_ENDED",
          "Auth",
          prev.currentUserId,
          "User signed out and revoked active session token."
        ),
      }));
    },

    switchRolePreview: (role) => {
      setState((prev) => {
        const found = prev.employees.find((e) => e.role === role && e.status === "Active");
        if (!found) return prev;
        return { ...prev, currentUserId: found.id, isAuthenticated: true };
      });
    },

    markNotificationRead: (id) => {
      setState((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) =>
          n.id === id ? { ...n, read: true } : n
        ),
      }));
    },

    markAllNotificationsRead: () => {
      setState((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) => ({ ...n, read: true })),
      }));
    },

    createEmployeeDirect: (input) => {
      const existingIds = state.employees.map((e) => e.employeeId);
      const permanentId = generateEmployeeId(input.name, input.joinedDate, existingIds);
      const team = state.teams.find((t) => t.id === input.teamId) || state.teams[1];
      const initials = input.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((s) => s[0]?.toUpperCase() || "")
        .join("");

      const newEmp: Employee = {
        id: `emp-${Date.now()}`,
        employeeId: permanentId,
        name: input.name.trim(),
        email: input.email.trim(),
        role: input.role,
        designation: input.designation.trim() || ROLE_LABELS[input.role],
        teamId: team.id,
        teamName: team.name,
        reportingManagerId: team.leaderId,
        reportingManagerName: team.leaderName,
        status: "Invited",
        joinedDate: input.joinedDate,
        avatarInitials: initials || "NV",
      };

      const inviteToken = `inv_${Math.random().toString(36).slice(2, 10)}`;
      const inviteLink = `/activate?token=${inviteToken}&eid=${encodeURIComponent(permanentId)}`;

      setState((prev) => {
        const actor =
          prev.employees.find((e) => e.id === prev.currentUserId) || prev.employees[0];
        return {
          ...prev,
          employees: [newEmp, ...prev.employees],
          notifications: addNotification(
            prev,
            `Account Created: ${newEmp.name}`,
            `${actor.name} (${ROLE_LABELS[actor.role]}) created ${permanentId}. Founder oversight notification recorded.`,
            "Account",
            "/employees"
          ),
          auditLogs: addAudit(
            prev,
            "EMPLOYEE_CREATED_DIRECT",
            "Employees",
            permanentId,
            `Created ${newEmp.name} (${ROLE_LABELS[newEmp.role]}). Single-use invitation dispatched.`
          ),
          activity: [
            {
              id: `act-${Date.now()}`,
              timestamp: "Just now",
              actor: actor.name,
              summary: `created employee account ${newEmp.name} (${permanentId}) and sent invitation.`,
              module: "Employees",
            },
            ...prev.activity,
          ],
        };
      });

      return { employee: newEmp, inviteLink };
    },

    requestEmployeeAccount: (input) => {
      const team = state.teams.find((t) => t.id === input.teamId) || state.teams[1];
      setState((prev) => {
        const actor =
          prev.employees.find((e) => e.id === prev.currentUserId) || prev.employees[0];
        const reqCode = `REQ-2026-0${prev.approvals.length + 11}`;
        const item: ApprovalItem = {
          id: `apr-${Date.now()}`,
          requestCode: reqCode,
          title: `New Account Request — ${input.name} (${input.designation})`,
          category: "Employee Account",
          classification: "Routine",
          requesterId: actor.id,
          requesterName: actor.name,
          requesterRole: actor.role,
          targetEmployeeName: input.name,
          assignedApproverRole: "management",
          assignedApproverName: "Bishwajeet",
          reason: input.reason,
          details: `Email: ${input.email} · Role: ${ROLE_LABELS[input.role]} · Team: ${team.name}`,
          status: "Pending",
          createdAt: nowStamp(),
        };
        return {
          ...prev,
          approvals: [item, ...prev.approvals],
          notifications: addNotification(
            prev,
            `Account Request: ${input.name}`,
            `${actor.name} requested a new ${ROLE_LABELS[input.role]} account for Management review.`,
            "Approval",
            "/approvals"
          ),
          auditLogs: addAudit(
            prev,
            "ACCOUNT_REQUEST_SUBMITTED",
            "Approval Centre",
            reqCode,
            `Team Leader requested account creation for ${input.name}.`
          ),
        };
      });
    },

    activateEmployee: (employeeId) => {
      setState((prev) => ({
        ...prev,
        employees: prev.employees.map((e) =>
          e.id === employeeId
            ? {
                ...e,
                status: "Active",
                activeSessionDevice: "Activated via Invite Link",
                activeSessionAt: nowStamp(),
              }
            : e
        ),
        auditLogs: addAudit(
          prev,
          "ACCOUNT_ACTIVATED",
          "Auth",
          employeeId,
          "Employee set password via single-use invitation link and activated account."
        ),
      }));
    },

    revokeEmployeeSession: (employeeId) => {
      setState((prev) => ({
        ...prev,
        employees: prev.employees.map((e) =>
          e.id === employeeId
            ? { ...e, activeSessionDevice: undefined, activeSessionAt: undefined }
            : e
        ),
        auditLogs: addAudit(
          prev,
          "SESSION_REVOKED",
          "Security",
          employeeId,
          "Active device session manually revoked by authorized authority."
        ),
      }));
    },

    submitApprovalRequest: (input) => {
      setState((prev) => {
        const actor =
          prev.employees.find((e) => e.id === prev.currentUserId) || prev.employees[0];
        const targetRole = getApprovalTarget(actor.role) || "founder";
        const approver = prev.employees.find((e) => e.role === targetRole) || prev.employees[0];
        const reqCode = `REQ-2026-0${prev.approvals.length + 11}`;
        const item: ApprovalItem = {
          id: `apr-${Date.now()}`,
          requestCode: reqCode,
          title: input.title,
          category: input.category,
          classification: input.classification,
          requesterId: actor.id,
          requesterName: actor.name,
          requesterRole: actor.role,
          targetEmployeeName: input.targetEmployeeName,
          assignedApproverRole: targetRole,
          assignedApproverName: approver.name,
          reason: input.reason,
          details: input.details,
          status: "Pending",
          createdAt: nowStamp(),
        };
        return {
          ...prev,
          approvals: [item, ...prev.approvals],
          notifications: addNotification(
            prev,
            `New ${input.classification} Request`,
            `${actor.name} submitted ${reqCode}: ${input.title}`,
            "Approval",
            "/approvals"
          ),
          auditLogs: addAudit(
            prev,
            "APPROVAL_REQUEST_CREATED",
            "Approval Centre",
            reqCode,
            `Submitted to ${ROLE_LABELS[targetRole]} (${approver.name}).`
          ),
        };
      });
    },

    decideApproval: (id, decision, note) => {
      setState((prev) => {
        const actor =
          prev.employees.find((e) => e.id === prev.currentUserId) || prev.employees[0];
        const target = prev.approvals.find((a) => a.id === id);
        if (!target || target.requesterId === actor.id) return prev; // Prevent self-approval

        const updatedApprovals = prev.approvals.map((a) =>
          a.id === id
            ? {
                ...a,
                status: decision,
                actedByName: actor.name,
                actedAuthority: `${ROLE_LABELS[actor.role]} Authority`,
                decidedAt: nowStamp(),
                decisionNote: note || `${decision} by ${actor.name}.`,
              }
            : a
        );

        let updatedEmployees = prev.employees;
        if (decision === "Approved" && target.category === "Offboarding" && target.targetEmployeeName) {
          updatedEmployees = prev.employees.map((e) =>
            e.name === target.targetEmployeeName
              ? {
                  ...e,
                  status: "Inactive",
                  activeSessionDevice: undefined,
                  activeSessionAt: undefined,
                }
              : e
          );
        }

        return {
          ...prev,
          approvals: updatedApprovals,
          employees: updatedEmployees,
          notifications: addNotification(
            prev,
            `Request ${decision}: ${target.requestCode}`,
            `${actor.name} marked "${target.title}" as ${decision}.`,
            "Approval",
            "/approvals"
          ),
          auditLogs: addAudit(
            prev,
            `APPROVAL_${decision.toUpperCase()}`,
            "Approval Centre",
            target.requestCode,
            `${note || decision} by ${actor.name} (${ROLE_LABELS[actor.role]}).`
          ),
        };
      });
    },

    recommendOffboarding: (employeeId, reason) => {
      setState((prev) => {
        const actor =
          prev.employees.find((e) => e.id === prev.currentUserId) || prev.employees[0];
        const emp = prev.employees.find((e) => e.id === employeeId);
        if (!emp) return prev;
        const reqCode = `REQ-2026-0${prev.approvals.length + 11}`;
        const item: ApprovalItem = {
          id: `apr-${Date.now()}`,
          requestCode: reqCode,
          title: `Offboarding Recommendation — ${emp.name}`,
          category: "Offboarding",
          classification: "Major",
          requesterId: actor.id,
          requesterName: actor.name,
          requesterRole: actor.role,
          targetEmployeeName: emp.name,
          assignedApproverRole: "management",
          assignedApproverName: "Bishwajeet",
          reason,
          details: `Employee ID: ${emp.employeeId} · Team: ${emp.teamName}. Active sessions will be revoked upon approval.`,
          status: "Pending",
          createdAt: nowStamp(),
        };
        return {
          ...prev,
          approvals: [item, ...prev.approvals],
          notifications: addNotification(
            prev,
            `Offboarding Recommended: ${emp.name}`,
            `${actor.name} submitted offboarding recommendation to Management.`,
            "Approval",
            "/approvals"
          ),
          auditLogs: addAudit(
            prev,
            "OFFBOARDING_RECOMMENDED",
            "Employees",
            emp.employeeId,
            reason
          ),
        };
      });
    },

    offboardEmployeeDirect: (employeeId, reason) => {
      setState((prev) => {
        const actor =
          prev.employees.find((e) => e.id === prev.currentUserId) || prev.employees[0];
        const emp = prev.employees.find((e) => e.id === employeeId);
        if (!emp) return prev;
        return {
          ...prev,
          employees: prev.employees.map((e) =>
            e.id === employeeId
              ? {
                  ...e,
                  status: "Inactive",
                  activeSessionDevice: undefined,
                  activeSessionAt: undefined,
                }
              : e
          ),
          notifications: addNotification(
            prev,
            `Employee Offboarded: ${emp.name}`,
            `${actor.name} deactivated ${emp.employeeId} and revoked all sessions. Founder notified.`,
            "Account",
            "/employees"
          ),
          auditLogs: addAudit(
            prev,
            "EMPLOYEE_OFFBOARDED",
            "Employees",
            emp.employeeId,
            `Reason: ${reason}. Documents and history preserved.`
          ),
        };
      });
    },

    updateTaskDeadline: (taskId, newDeadline) => {
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId ? { ...t, deadline: newDeadline } : t
        ),
        auditLogs: addAudit(
          prev,
          "TASK_DEADLINE_EXTENDED",
          "Tasks",
          taskId,
          `Extended deadline to ${newDeadline}. Underlying status left unchanged.`
        ),
      }));
    },

    updateTaskStatus: (taskId, status, progress) => {
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                status,
                progress:
                  typeof progress === "number"
                    ? progress
                    : status === "Completed"
                    ? 100
                    : t.progress,
              }
            : t
        ),
      }));
    },

    submitTaskWork: (taskId, note) => {
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                status: "In Review",
                progress: Math.max(t.progress, 90),
                submissionNote: note,
                submittedAt: nowStamp(),
              }
            : t
        ),
        auditLogs: addAudit(
          prev,
          "TASK_SUBMITTED",
          "Tasks",
          taskId,
          "Submitted work note for review (meeting-based review workflow)."
        ),
      }));
    },

    createTask: (input) => {
      setState((prev) => {
        const proj = prev.projects.find((p) => p.id === input.projectId) || prev.projects[0];
        const assignee = prev.employees.find((e) => e.id === input.assigneeId) || prev.employees[0];
        const actor =
          prev.employees.find((e) => e.id === prev.currentUserId) || prev.employees[0];
        const newTask: Task = {
          id: `task-${Date.now()}`,
          projectId: proj.id,
          projectName: proj.name,
          title: input.title,
          description: input.description,
          assigneeId: assignee.id,
          assigneeName: assignee.name,
          assignerName: actor.name,
          priority: input.priority,
          status: "To Do",
          deadline: input.deadline,
          progress: 0,
        };
        return {
          ...prev,
          tasks: [newTask, ...prev.tasks],
          notifications: addNotification(
            prev,
            `Task Assigned: ${input.title}`,
            `Assigned to ${assignee.name} · Due ${input.deadline}`,
            "Project",
            "/tasks"
          ),
        };
      });
    },

    toggleResourceCompletion: (courseId, moduleId, resourceId) => {
      setState((prev) => ({
        ...prev,
        courses: prev.courses.map((c) => {
          if (c.id !== courseId) return c;
          const updatedModules = c.modules.map((m) =>
            m.id !== moduleId
              ? m
              : {
                  ...m,
                  resources: m.resources.map((r) =>
                    r.id === resourceId ? { ...r, completed: !r.completed } : r
                  ),
                }
          );
          const allRes = updatedModules.flatMap((m) => m.resources);
          const done = allRes.filter((r) => r.completed).length;
          const rate = allRes.length ? Math.round((done / allRes.length) * 100) : 0;
          return { ...c, modules: updatedModules, completionRate: rate };
        }),
      }));
    },

    createCourse: (input) => {
      const actor =
        state.employees.find((e) => e.id === state.currentUserId) || state.employees[0];
      const newCourse: Course = {
        id: `crs-${Date.now()}`,
        code: input.code.toUpperCase(),
        title: input.title,
        category: input.category,
        instructor: actor.name,
        instructorRole: actor.designation,
        duration: input.duration || "4 Weeks",
        startDate: new Date().toISOString().slice(0, 10),
        endDate: "2027-02-28",
        status: "Published",
        description: input.description,
        objectives: ["Define structured module goals directly inside Course Content."],
        prerequisites: ["Active NANDVORA internal account"],
        outcomes: ["Trackable completion across assigned roles"],
        enrolledCount: 1,
        completionRate: 0,
        assignedRoles: ["team_leader", "team_member", "intern"],
        modules: [
          {
            id: `mod-${Date.now()}`,
            number: 1,
            title: "Module 1 — Introduction & Overview",
            summary: "First module ready for PDFs, videos, slides, and reference links.",
            resources: [],
          },
        ],
        assignments: [],
      };
      setState((prev) => ({
        ...prev,
        courses: [newCourse, ...prev.courses],
        auditLogs: addAudit(
          prev,
          "COURSE_CREATED",
          "Learning Centre",
          newCourse.code,
          `Created course "${newCourse.title}" without code changes.`
        ),
      }));
      return newCourse;
    },

    addCourseModule: (courseId, title, summary) => {
      setState((prev) => ({
        ...prev,
        courses: prev.courses.map((c) => {
          if (c.id !== courseId) return c;
          const nextNum = c.modules.length + 1;
          return {
            ...c,
            modules: [
              ...c.modules,
              {
                id: `mod-${Date.now()}`,
                number: nextNum,
                title,
                summary,
                resources: [],
              },
            ],
          };
        }),
      }));
    },

    deleteCourseModule: (courseId, moduleId) => {
      setState((prev) => ({
        ...prev,
        courses: prev.courses.map((c) => {
          if (c.id !== courseId) return c;
          const remaining = c.modules
            .filter((m) => m.id !== moduleId)
            .map((m, i) => ({ ...m, number: i + 1 }));
          return { ...c, modules: remaining };
        }),
      }));
    },

    moveCourseModule: (courseId, moduleId, direction) => {
      setState((prev) => ({
        ...prev,
        courses: prev.courses.map((c) => {
          if (c.id !== courseId) return c;
          const idx = c.modules.findIndex((m) => m.id === moduleId);
          if (idx < 0) return c;
          const targetIdx = direction === "up" ? idx - 1 : idx + 1;
          if (targetIdx < 0 || targetIdx >= c.modules.length) return c;
          const copy = [...c.modules];
          const temp = copy[idx];
          copy[idx] = copy[targetIdx];
          copy[targetIdx] = temp;
          return {
            ...c,
            modules: copy.map((m, i) => ({ ...m, number: i + 1 })),
          };
        }),
      }));
    },

    addCourseResource: (courseId, moduleId, title, type, durationOrSize, summary, url) => {
      setState((prev) => ({
        ...prev,
        courses: prev.courses.map((c) => {
          if (c.id !== courseId) return c;
          return {
            ...c,
            modules: c.modules.map((m) =>
              m.id !== moduleId
                ? m
                : {
                    ...m,
                    resources: [
                      ...m.resources,
                      {
                        id: `res-${Date.now()}`,
                        title,
                        type,
                        durationOrSize: durationOrSize || "Resource",
                        summary,
                        url: url?.trim() || undefined,
                        completed: false,
                      },
                    ],
                  }
            ),
          };
        }),
      }));
    },

    deleteCourseResource: (courseId, moduleId, resourceId) => {
      setState((prev) => ({
        ...prev,
        courses: prev.courses.map((c) => {
          if (c.id !== courseId) return c;
          const updatedModules = c.modules.map((m) =>
            m.id !== moduleId
              ? m
              : { ...m, resources: m.resources.filter((r) => r.id !== resourceId) }
          );
          const allRes = updatedModules.flatMap((m) => m.resources);
          const done = allRes.filter((r) => r.completed).length;
          return {
            ...c,
            modules: updatedModules,
            completionRate: allRes.length ? Math.round((done / allRes.length) * 100) : 0,
          };
        }),
      }));
    },

    addCourseAssignment: (courseId, input) => {
      setState((prev) => ({
        ...prev,
        courses: prev.courses.map((c) =>
          c.id !== courseId
            ? c
            : {
                ...c,
                assignments: [
                  ...c.assignments,
                  {
                    id: `asg-${Date.now()}`,
                    courseId,
                    title: input.title,
                    moduleRef: input.moduleRef,
                    description: input.description,
                    instructions: input.instructions,
                    dueDate: input.dueDate,
                    maxMarks: input.maxMarks,
                    status: "Not Started",
                  },
                ],
              }
        ),
        auditLogs: addAudit(
          prev,
          "ASSIGNMENT_CREATED",
          "Learning Centre",
          courseId,
          `Added assignment "${input.title}" (due ${input.dueDate}).`
        ),
      }));
    },

    updateEmployeeProfile: (employeeId, patch) => {
      setState((prev) => ({
        ...prev,
        employees: prev.employees.map((e) =>
          e.id === employeeId ? { ...e, ...patch } : e
        ),
      }));
    },

    updateEmployeeRoleOrTeam: (employeeId, patch) => {
      const actor =
        state.employees.find((e) => e.id === state.currentUserId) || state.employees[0];
      const target = state.employees.find((e) => e.id === employeeId);
      const team = state.teams.find((t) => t.id === patch.teamId) || state.teams[1];
      if (!target) return { mode: "updated" };

      // PRD v1.2 Section 3: Management changing role/permissions requests Founder approval
      if (actor.role !== "founder" && patch.role !== target.role) {
        setState((prev) => {
          const reqCode = `REQ-2026-0${prev.approvals.length + 11}`;
          const item: ApprovalItem = {
            id: `apr-${Date.now()}`,
            requestCode: reqCode,
            title: `Role Change Request — ${target.name} to ${ROLE_LABELS[patch.role]}`,
            category: "Role / Permission Change",
            classification: "Major",
            requesterId: actor.id,
            requesterName: actor.name,
            requesterRole: actor.role,
            targetEmployeeName: target.name,
            assignedApproverRole: "founder",
            assignedApproverName: "Om",
            reason: `Update designation to ${patch.designation} in ${team.name}.`,
            details: `Current: ${ROLE_LABELS[target.role]} → Proposed: ${ROLE_LABELS[patch.role]}. Permanent ID ${target.employeeId} unchanged.`,
            status: "Pending",
            createdAt: nowStamp(),
          };
          return {
            ...prev,
            approvals: [item, ...prev.approvals],
            notifications: addNotification(
              prev,
              `Role Change Requested: ${target.name}`,
              `${actor.name} requested Founder approval to move ${target.name} to ${ROLE_LABELS[patch.role]}.`,
              "Approval",
              "/approvals"
            ),
            auditLogs: addAudit(
              prev,
              "ROLE_CHANGE_REQUESTED",
              "Employees",
              target.employeeId,
              `Proposed role ${ROLE_LABELS[patch.role]} submitted to Founder.`
            ),
          };
        });
        return { mode: "requested" };
      }

      setState((prev) => ({
        ...prev,
        employees: prev.employees.map((e) =>
          e.id === employeeId
            ? {
                ...e,
                role: patch.role,
                designation: patch.designation,
                teamId: team.id,
                teamName: team.name,
                reportingManagerId: team.leaderId,
                reportingManagerName: team.leaderName,
              }
            : e
        ),
        auditLogs: addAudit(
          prev,
          "EMPLOYEE_UPDATED",
          "Employees",
          target.employeeId,
          `Updated role to ${ROLE_LABELS[patch.role]}, designation to "${patch.designation}", team to ${team.name}. Permanent ID unchanged.`
        ),
      }));
      return { mode: "updated" };
    },

    createProject: (input) => {
      setState((prev) => {
        const actor =
          prev.employees.find((e) => e.id === prev.currentUserId) || prev.employees[0];
        const team = prev.teams.find((t) => t.id === input.teamId) || prev.teams[1];
        const memberIds = prev.employees
          .filter((e) => e.teamId === team.id && e.status === "Active")
          .map((e) => e.id);
        const proj: Project = {
          id: `proj-${Date.now()}`,
          code: input.code.toUpperCase(),
          name: input.name,
          description: input.description,
          objectives: input.objectives.length
            ? input.objectives
            : ["Deliver milestones on schedule and report weekly."],
          ownerId: actor.id,
          ownerName: actor.name,
          leaderId: team.leaderId,
          leaderName: team.leaderName,
          teamId: team.id,
          memberIds,
          status: "Active",
          progress: 0,
          startDate: new Date().toISOString().slice(0, 10),
          targetDate: input.targetDate,
        };
        return {
          ...prev,
          projects: [proj, ...prev.projects],
          notifications: addNotification(
            prev,
            `Project Created: ${proj.name}`,
            `${actor.name} launched ${proj.code} assigned to ${team.name}.`,
            "Project",
            "/projects"
          ),
          auditLogs: addAudit(
            prev,
            "PROJECT_CREATED",
            "Projects",
            proj.code,
            `Created project "${proj.name}" targeting ${proj.targetDate}.`
          ),
        };
      });
    },

    createDocument: (input) => {
      setState((prev) => {
        const actor =
          prev.employees.find((e) => e.id === prev.currentUserId) || prev.employees[0];
        const doc: CompanyDocument = {
          id: `doc-${Date.now()}`,
          title: input.title,
          category: input.category,
          accessLevel: input.accessLevel,
          currentVersion: "v1.0",
          fileType: input.fileType,
          fileSize: input.fileSize || (input.storageSource === "Google Drive Link" ? "Drive Link" : "1.0 MB"),
          storageSource: input.storageSource,
          externalUrl: input.externalUrl?.trim() || undefined,
          updatedBy: actor.name,
          updatedAt: nowStamp(),
          versions: [
            {
              version: "v1.0",
              updatedBy: actor.name,
              updatedAt: nowStamp(),
              changeNote: input.changeNote || "Initial document upload.",
              fileSize: input.fileSize || "Drive Link",
            },
          ],
        };
        return {
          ...prev,
          documents: [doc, ...prev.documents],
          auditLogs: addAudit(
            prev,
            "DOCUMENT_CREATED",
            "Documents",
            doc.id,
            `Added "${doc.title}" (${doc.storageSource}).`
          ),
        };
      });
    },

    submitAssignment: (courseId, assignmentId, note, fileName) => {
      setState((prev) => ({
        ...prev,
        courses: prev.courses.map((c) =>
          c.id !== courseId
            ? c
            : {
                ...c,
                assignments: c.assignments.map((a) =>
                  a.id === assignmentId
                    ? {
                        ...a,
                        status: "Submitted",
                        submittedAt: nowStamp(),
                        submissionNote: note,
                        submissionFile: fileName || "submission-upload.pdf",
                      }
                    : a
                ),
              }
        ),
      }));
    },

    evaluateAssignment: (courseId, assignmentId, marks, feedback, status) => {
      setState((prev) => ({
        ...prev,
        courses: prev.courses.map((c) =>
          c.id !== courseId
            ? c
            : {
                ...c,
                assignments: c.assignments.map((a) =>
                  a.id === assignmentId
                    ? { ...a, awardedMarks: marks, feedback, status }
                    : a
                ),
              }
        ),
      }));
    },

    uploadWeeklyReport: (input) => {
      setState((prev) => {
        const actor =
          prev.employees.find((e) => e.id === prev.currentUserId) || prev.employees[0];
        const report: WeeklyLearningReport = {
          id: `wlr-${Date.now()}`,
          weekLabel: input.weekLabel,
          uploadedBy: actor.name,
          uploadedAt: nowStamp(),
          summary: input.summary,
          completionAvg: input.completionAvg,
          activeLearners: input.activeLearners,
          flaggedItems: input.flaggedItems || "None",
          fileName: input.fileName || "NANDVORA_Weekly_Learning_Report.pdf",
        };
        return {
          ...prev,
          weeklyReports: [report, ...prev.weeklyReports],
          notifications: addNotification(
            prev,
            `Weekly Report Uploaded: ${input.weekLabel}`,
            `${actor.name} uploaded a new weekly learning report for Founder review.`,
            "Learning",
            "/learning"
          ),
          auditLogs: addAudit(
            prev,
            "WEEKLY_REPORT_UPLOADED",
            "Learning Centre",
            report.id,
            `Uploaded ${report.fileName}`
          ),
        };
      });
    },

    restoreDocumentVersion: (docId, version) => {
      setState((prev) => {
        const actor =
          prev.employees.find((e) => e.id === prev.currentUserId) || prev.employees[0];
        return {
          ...prev,
          documents: prev.documents.map((d) => {
            if (d.id !== docId) return d;
            const targetVer = d.versions.find((v) => v.version === version);
            if (!targetVer) return d;
            const restoredVersion = `${version}-r`;
            return {
              ...d,
              currentVersion: restoredVersion,
              updatedBy: actor.name,
              updatedAt: nowStamp(),
              versions: [
                {
                  version: restoredVersion,
                  updatedBy: actor.name,
                  updatedAt: nowStamp(),
                  changeNote: `Restored content from ${version}.`,
                  fileSize: targetVer.fileSize,
                },
                ...d.versions,
              ],
            };
          }),
          auditLogs: addAudit(
            prev,
            "DOCUMENT_VERSION_RESTORED",
            "Documents",
            docId,
            `Restored version ${version}.`
          ),
        };
      });
    },

    addDocumentVersion: (docId, changeNote, fileSize) => {
      setState((prev) => {
        const actor =
          prev.employees.find((e) => e.id === prev.currentUserId) || prev.employees[0];
        return {
          ...prev,
          documents: prev.documents.map((d) => {
            if (d.id !== docId) return d;
            const nextNum = d.versions.length + 1;
            const nextVer = `v${nextNum}.0`;
            return {
              ...d,
              currentVersion: nextVer,
              fileSize: fileSize || d.fileSize,
              updatedBy: actor.name,
              updatedAt: nowStamp(),
              versions: [
                {
                  version: nextVer,
                  updatedBy: actor.name,
                  updatedAt: nowStamp(),
                  changeNote,
                  fileSize: fileSize || d.fileSize,
                },
                ...d.versions,
              ],
            };
          }),
        };
      });
    },

    updatePolicyBackup: (policyId, backupApprover) => {
      setState((prev) => ({
        ...prev,
        policies: prev.policies.map((p) =>
          p.id === policyId ? { ...p, backupApprover } : p
        ),
        auditLogs: addAudit(
          prev,
          "APPROVAL_POLICY_UPDATED",
          "Admin Settings",
          policyId,
          `Updated backup approver to "${backupApprover}".`
        ),
      }));
    },

    postAnnouncement: (title, body, scope) => {
      setState((prev) => {
        const actor =
          prev.employees.find((e) => e.id === prev.currentUserId) || prev.employees[0];
        return {
          ...prev,
          announcements: [
            {
              id: `ann-${Date.now()}`,
              title,
              body,
              scope,
              author: actor.name,
              date: new Date().toISOString().slice(0, 10),
            },
            ...prev.announcements,
          ],
          notifications: addNotification(
            prev,
            `Announcement: ${title}`,
            body.slice(0, 90),
            "Announcement",
            "/announcements"
          ),
        };
      });
    },

    sendChatMessage: (input) => {
      const trimmed = input.body.trim();
      if (!trimmed) return;
      if (input.channelType === "private" && !input.recipientId) return;
      setState((prev) => {
        const sender =
          prev.employees.find((e) => e.id === prev.currentUserId) ||
          prev.employees[0];
        const existing = prev.chatMessages || INITIAL_CHAT_MESSAGES;
        const msg: ChatMessage = {
          id: `msg-${Date.now()}-${Math.floor(Math.random() * 100)}`,
          channelType: input.channelType,
          senderId: sender.id,
          senderName: sender.name,
          senderRole: sender.role,
          recipientId: input.channelType === "private" ? input.recipientId : undefined,
          body: trimmed,
          timestamp: new Date().toTimeString().slice(0, 5),
        };
        return {
          ...prev,
          chatMessages: [...existing, msg],
        };
      });
    },

    deleteChatMessage: (id) => {
      setState((prev) => {
        const actor =
          prev.employees.find((e) => e.id === prev.currentUserId) ||
          prev.employees[0];
        const existing = prev.chatMessages || INITIAL_CHAT_MESSAGES;
        return {
          ...prev,
          chatMessages: existing.filter((m) => {
            if (m.id !== id) return true;
            // Sender can delete own message; Founder can moderate Global messages
            if (m.senderId === actor.id) return false;
            if (actor.role === "founder" && m.channelType === "global") return false;
            return true;
          }),
        };
      });
    },

    setCompanyTheme: (theme) => {
      document.documentElement.dataset.theme = theme;
      setState((prev) => ({
        ...prev,
        companyTheme: theme,
        auditLogs: addAudit(
          prev,
          "THEME_UPDATED",
          "Admin Settings",
          theme,
          `Company-wide portal theme changed to "${theme}".`
        ),
      }));
    },

    resetDemoData: () => {
      window.localStorage.removeItem(STORAGE_KEY);
      document.documentElement.dataset.theme = DEFAULT_STATE.companyTheme;
      setState(DEFAULT_STATE);
    },
  };

  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>;
}

export function usePortal(): PortalContextValue {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error("usePortal must be used inside PortalProvider");
  return ctx;
}
