import { RoleKey } from "./types";

export const ROLE_LABELS: Record<RoleKey, string> = {
  founder: "Founder",
  management: "Management",
  team_leader: "Team Leader",
  team_member: "Team Member",
  intern: "Intern",
};

export const ROLE_HIERARCHY_LEVEL: Record<RoleKey, number> = {
  founder: 4,
  management: 3,
  team_leader: 2,
  team_member: 1,
  intern: 1,
};

export interface RolePermissions {
  canCreateEmployeeDirectly: boolean;
  canRequestEmployeeAccount: boolean;
  canDecideOffboarding: boolean;
  canRecommendOffboarding: boolean;
  canViewCompanyFinance: boolean;
  canViewTeamFinance: boolean;
  canManageCourses: boolean;
  canViewDetailedLearningProgress: boolean;
  canViewWeeklyLearningReports: boolean;
  canUploadWeeklyLearningReports: boolean;
  canExtendTaskDeadlines: boolean;
  canApproveRequests: boolean;
  canManageApprovalPolicies: boolean;
  canViewAdminAndAudit: boolean;
  canManageRoles: boolean;
  canRestoreDocumentVersions: boolean;
  canPublishAnnouncements: boolean;
  canViewAttendanceTeam: boolean;
}

export const ROLE_PERMISSIONS: Record<RoleKey, RolePermissions> = {
  founder: {
    canCreateEmployeeDirectly: true,
    canRequestEmployeeAccount: false,
    canDecideOffboarding: true,
    canRecommendOffboarding: false,
    canViewCompanyFinance: true,
    canViewTeamFinance: true,
    canManageCourses: true,
    // PRD v1.2 Section 10.4: Founder sees ONLY weekly uploaded reports, not routine individual progress
    canViewDetailedLearningProgress: false,
    canViewWeeklyLearningReports: true,
    canUploadWeeklyLearningReports: false,
    canExtendTaskDeadlines: true,
    canApproveRequests: true,
    canManageApprovalPolicies: true,
    canViewAdminAndAudit: true,
    canManageRoles: true,
    canRestoreDocumentVersions: true,
    canPublishAnnouncements: true,
    canViewAttendanceTeam: true,
  },
  management: {
    canCreateEmployeeDirectly: true,
    canRequestEmployeeAccount: false,
    canDecideOffboarding: true,
    canRecommendOffboarding: false,
    canViewCompanyFinance: true,
    canViewTeamFinance: true,
    canManageCourses: true,
    canViewDetailedLearningProgress: true,
    canViewWeeklyLearningReports: true,
    canUploadWeeklyLearningReports: true,
    canExtendTaskDeadlines: true,
    canApproveRequests: true,
    canManageApprovalPolicies: true, // Delegated policies only
    canViewAdminAndAudit: true,
    canManageRoles: false, // Must request Founder approval
    canRestoreDocumentVersions: true,
    canPublishAnnouncements: true,
    canViewAttendanceTeam: true,
  },
  team_leader: {
    canCreateEmployeeDirectly: false,
    canRequestEmployeeAccount: true,
    canDecideOffboarding: false,
    canRecommendOffboarding: true,
    canViewCompanyFinance: false,
    canViewTeamFinance: true,
    canManageCourses: false,
    canViewDetailedLearningProgress: true,
    canViewWeeklyLearningReports: false,
    canUploadWeeklyLearningReports: false,
    canExtendTaskDeadlines: true,
    canApproveRequests: true,
    canManageApprovalPolicies: false,
    canViewAdminAndAudit: false,
    canManageRoles: false,
    canRestoreDocumentVersions: false,
    canPublishAnnouncements: true,
    canViewAttendanceTeam: true,
  },
  team_member: {
    canCreateEmployeeDirectly: false,
    canRequestEmployeeAccount: false,
    canDecideOffboarding: false,
    canRecommendOffboarding: false,
    canViewCompanyFinance: false,
    canViewTeamFinance: false,
    canManageCourses: false,
    canViewDetailedLearningProgress: false,
    canViewWeeklyLearningReports: false,
    canUploadWeeklyLearningReports: false,
    canExtendTaskDeadlines: false,
    canApproveRequests: false,
    canManageApprovalPolicies: false,
    canViewAdminAndAudit: false,
    canManageRoles: false,
    canRestoreDocumentVersions: false,
    canPublishAnnouncements: false,
    canViewAttendanceTeam: false,
  },
  intern: {
    canCreateEmployeeDirectly: false,
    canRequestEmployeeAccount: false,
    canDecideOffboarding: false,
    canRecommendOffboarding: false,
    canViewCompanyFinance: false,
    canViewTeamFinance: false,
    canManageCourses: false,
    canViewDetailedLearningProgress: false,
    canViewWeeklyLearningReports: false,
    canUploadWeeklyLearningReports: false,
    canExtendTaskDeadlines: false,
    canApproveRequests: false,
    canManageApprovalPolicies: false,
    canViewAdminAndAudit: false,
    canManageRoles: false,
    canRestoreDocumentVersions: false,
    canPublishAnnouncements: false,
    canViewAttendanceTeam: false,
  },
};

export function canSeeNavModule(role: RoleKey, href: string): boolean {
  const perms = ROLE_PERMISSIONS[role];
  if (href === "/admin") return perms.canViewAdminAndAudit;
  if (href === "/roles") return role === "founder" || role === "management";
  if (href === "/employees") return role === "founder" || role === "management" || role === "team_leader";
  return true;
}

export function getApprovalTarget(role: RoleKey): RoleKey | null {
  if (role === "intern" || role === "team_member") return "team_leader";
  if (role === "team_leader") return "management";
  if (role === "management") return "founder";
  return null;
}
