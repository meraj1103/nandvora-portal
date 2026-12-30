"use client";

import React from "react";
import { PortalShell } from "@/components/PortalShell";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/ui/Badges";
import { usePortal } from "@/context/PortalContext";
import { ROLE_PERMISSIONS } from "@/lib/rbac";

export default function AttendancePage() {
  const { currentUser, attendance } = usePortal();
  const perms = ROLE_PERMISSIONS[currentUser.role];

  const rows = perms.canViewAttendanceTeam
    ? attendance
    : attendance.filter((a) => a.employeeId === currentUser.id);

  return (
    <PortalShell>
      <PageHeader
        eyebrow="Screen 27 · Attendance Records"
        title="Attendance Management"
        description={
          perms.canViewAttendanceTeam
            ? "Team and company attendance log with check-in timestamps and status indicators."
            : "Personal attendance history."
        }
      />
      <div className="nvd-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="nvd-table-head">
              <tr>
                <th className="px-5 py-3.5">Employee</th>
                <th className="px-4 py-3.5">Team</th>
                <th className="px-4 py-3.5">Date</th>
                <th className="px-4 py-3.5">Check-In</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borderbrown-subtle">
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-mocha-light/30">
                  <td className="px-5 py-3.5 font-medium text-cream">{r.employeeName}</td>
                  <td className="px-4 py-3.5 text-xs text-cream-muted">{r.teamName}</td>
                  <td className="px-4 py-3.5 text-xs text-cream-muted">{r.date}</td>
                  <td className="px-4 py-3.5 font-mono text-xs text-cream">{r.checkIn}</td>
                  <td className="px-4 py-3.5">
                    <StatusBadge
                      tone={
                        r.status === "Present"
                          ? "success"
                          : r.status === "Remote"
                          ? "info"
                          : r.status === "Late"
                          ? "warning"
                          : "danger"
                      }
                    >
                      {r.status}
                    </StatusBadge>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-cream-dim">{r.note || "—"}</td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-sm text-cream-muted">
                    No attendance entries recorded for today.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </PortalShell>
  );
}
