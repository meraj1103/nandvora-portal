"use client";

import React from "react";
import { ArrowDown } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { PageHeader } from "@/components/PageHeader";
import { RoleBadge } from "@/components/ui/Badges";
import { usePortal } from "@/context/PortalContext";
import { RoleKey } from "@/lib/types";

const TIERS: Array<{ title: string; subtitle: string; roles: RoleKey[] }> = [
  {
    title: "Tier 1 — Founder",
    subtitle: "Complete authority, approval policy configuration, finance oversight, and weekly learning reports.",
    roles: ["founder"],
  },
  {
    title: "Tier 2 — Management",
    subtitle: "Direct employee account creation, course authoring, weekly learning report uploads, and TL approvals.",
    roles: ["management"],
  },
  {
    title: "Tier 3 — Team Leaders",
    subtitle: "Supervise teams, extend deadlines, monitor detailed learning progress, and recommend offboarding.",
    roles: ["team_leader"],
  },
  {
    title: "Tier 4 — Team Members & Interns",
    subtitle: "Same organizational tier with tailored responsibilities across projects, tasks, and assigned learning.",
    roles: ["team_member", "intern"],
  },
];

export default function HierarchyPage() {
  const { employees } = usePortal();

  return (
    <PortalShell>
      <PageHeader
        eyebrow="Screen 13 · Organizational Structure"
        title="Company Hierarchy"
        description="Official four-tier NANDVORA authority chain governing reporting, approvals, and RBAC boundaries."
      />

      <div className="space-y-4">
        {TIERS.map((tier, idx) => {
          const members = employees.filter(
            (e) => tier.roles.includes(e.role) && e.status !== "Inactive"
          );
          return (
            <React.Fragment key={tier.title}>
              <section className="nvd-card p-6">
                <div className="mb-4">
                  <h2 className="font-serif text-xl text-cream">{tier.title}</h2>
                  <p className="text-xs text-cream-dim mt-0.5">{tier.subtitle}</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {members.map((m) => (
                    <div
                      key={m.id}
                      className="rounded-lg border border-borderbrown bg-espresso-dark p-3.5 flex items-center gap-3"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-caramel/40 bg-caramel-muted text-xs font-semibold text-caramel-light">
                        {m.avatarInitials}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-cream truncate">{m.name}</div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <RoleBadge role={m.role} />
                          <span className="text-[11px] text-cream-dim truncate">{m.teamName}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
              {idx < TIERS.length - 1 && (
                <div className="flex justify-center">
                  <ArrowDown className="h-5 w-5 text-caramel-light/70" />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </PortalShell>
  );
}
