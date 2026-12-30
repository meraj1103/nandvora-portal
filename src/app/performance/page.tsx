"use client";

import React from "react";
import { PortalShell } from "@/components/PortalShell";
import { PageHeader } from "@/components/PageHeader";
import { RoleBadge } from "@/components/ui/Badges";
import { usePortal } from "@/context/PortalContext";
import { ROLE_PERMISSIONS } from "@/lib/rbac";

export default function PerformancePage() {
  const { currentUser, performance } = usePortal();
  const perms = ROLE_PERMISSIONS[currentUser.role];

  const rows = perms.canViewAttendanceTeam
    ? performance
    : performance.filter((p) => p.employeeId === currentUser.id);

  return (
    <PortalShell>
      <PageHeader
        eyebrow="Screen 28 · Review Snapshots"
        title="Performance Management"
        description="Task completion, quality, timeliness, and learning metrics. Final weighted scoring formula remains configurable."
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {rows.map((p) => (
          <div key={p.id} className="nvd-card p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-serif text-lg text-cream">{p.employeeName}</h2>
                <div className="mt-1 flex items-center gap-2">
                  <RoleBadge role={p.role} />
                  <span className="text-xs text-cream-dim">{p.period}</span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-[10px] uppercase tracking-wider text-cream-dim">Avg Signal</div>
                <div className="font-serif text-2xl text-caramel-light">
                  {Math.round((p.taskCompletion + p.quality + p.timeliness + p.learning) / 4)}%
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              {[
                { label: "Task Completion", val: p.taskCompletion },
                { label: "Work Quality", val: p.quality },
                { label: "Timeliness", val: p.timeliness },
                { label: "Learning", val: p.learning },
              ].map((m) => (
                <div key={m.label}>
                  <div className="flex justify-between mb-1 text-cream-muted">
                    <span>{m.label}</span>
                    <span className="text-cream font-medium">{m.val}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-espresso-dark overflow-hidden">
                    <div className="h-full bg-caramel" style={{ width: `${m.val}%` }} />
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-lg border border-borderbrown-subtle bg-espresso-dark p-3 text-xs text-cream-muted">
              {p.reviewerNote}
            </div>
          </div>
        ))}
      </div>
    </PortalShell>
  );
}
