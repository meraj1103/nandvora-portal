"use client";

import React from "react";
import { Check, Minus } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { PageHeader } from "@/components/PageHeader";
import { ROLE_LABELS, ROLE_PERMISSIONS } from "@/lib/rbac";
import { RoleKey } from "@/lib/types";

const ROLES: RoleKey[] = ["founder", "management", "team_leader", "team_member", "intern"];

const ROWS: Array<{ label: string; key: keyof (typeof ROLE_PERMISSIONS)["founder"] }> = [
  { label: "Create employee accounts directly", key: "canCreateEmployeeDirectly" },
  { label: "Request employee accounts (to Management)", key: "canRequestEmployeeAccount" },
  { label: "Final offboarding decision", key: "canDecideOffboarding" },
  { label: "Recommend offboarding", key: "canRecommendOffboarding" },
  { label: "View full / authorized company finance", key: "canViewCompanyFinance" },
  { label: "View team finance (assigned team)", key: "canViewTeamFinance" },
  { label: "Create & manage LMS courses (no code)", key: "canManageCourses" },
  { label: "View detailed individual learning progress", key: "canViewDetailedLearningProgress" },
  { label: "View weekly uploaded learning reports", key: "canViewWeeklyLearningReports" },
  { label: "Upload weekly learning reports", key: "canUploadWeeklyLearningReports" },
  { label: "Extend task deadlines", key: "canExtendTaskDeadlines" },
  { label: "Approve hierarchy requests", key: "canApproveRequests" },
  { label: "Manage approval policies", key: "canManageApprovalPolicies" },
  { label: "Restore document versions", key: "canRestoreDocumentVersions" },
  { label: "Access Admin Settings & Audit Logs", key: "canViewAdminAndAudit" },
];

export default function RolesMatrixPage() {
  return (
    <PortalShell>
      <PageHeader
        eyebrow="Screen 14 · Server-Enforced RBAC"
        title="Roles and Permissions"
        description="Permission boundaries confirmed in PRD v1.2. Frontend hiding is convenience only — backend and database policies enforce every rule."
      />

      <div className="nvd-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="nvd-table-head">
              <tr>
                <th className="px-5 py-3.5">Capability</th>
                {ROLES.map((r) => (
                  <th key={r} className="px-4 py-3.5 text-center whitespace-nowrap">
                    {ROLE_LABELS[r]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-borderbrown-subtle">
              {ROWS.map((row) => (
                <tr key={row.key} className="hover:bg-mocha-light/30">
                  <td className="px-5 py-3 text-xs font-medium text-cream">{row.label}</td>
                  {ROLES.map((r) => {
                    const ok = ROLE_PERMISSIONS[r][row.key];
                    return (
                      <td key={r} className="px-4 py-3 text-center">
                        {ok ? (
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-status-success/15 text-[#9bc8a2]">
                            <Check className="h-3.5 w-3.5" />
                          </span>
                        ) : (
                          <Minus className="mx-auto h-3.5 w-3.5 text-cream-dim/50" />
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </PortalShell>
  );
}
