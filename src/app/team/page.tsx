"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Mail, MapPin } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { PageHeader } from "@/components/PageHeader";
import { RoleBadge, StatusBadge } from "@/components/ui/Badges";
import { usePortal } from "@/context/PortalContext";

export default function TeamDirectoryPage() {
  const { employees, teams } = usePortal();

  return (
    <PortalShell>
      <PageHeader
        eyebrow="Screens 11–12 · Core Team"
        title="Team Directory"
        description="Click any NANDVORA team member to open their dedicated profile page with assigned projects, tasks, learning tracks, and approvals."
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        {teams.map((t) => (
          <div key={t.id} className="nvd-card p-6 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-caramel-light">{t.code}</span>
              <StatusBadge tone="neutral">{t.memberCount} members</StatusBadge>
            </div>
            <h2 className="font-serif text-lg text-cream">{t.name}</h2>
            <p className="text-xs text-cream-dim">{t.focus}</p>
            <div className="pt-2 border-t border-borderbrown-subtle text-xs text-cream-muted">
              Lead: <strong className="text-cream">{t.leaderName}</strong>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {employees.map((e) => (
          <Link
            key={e.id}
            href={`/team/${e.id}`}
            className="group nvd-card p-6 space-y-3.5 hover:border-caramel/65 transition-all"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-caramel/40 bg-caramel-muted font-semibold text-sm text-caramel-light">
                  {e.avatarInitials}
                </div>
                <div className="min-w-0">
                  <div className="font-medium text-cream group-hover:text-caramel-light transition-colors truncate">
                    {e.name}
                  </div>
                  <div className="font-mono text-[10px] text-caramel-light truncate">
                    {e.employeeId}
                  </div>
                </div>
              </div>
              <StatusBadge
                tone={e.status === "Active" ? "success" : e.status === "Invited" ? "warning" : "danger"}
              >
                {e.status}
              </StatusBadge>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <RoleBadge role={e.role} />
              <span className="text-xs text-cream-muted">{e.designation}</span>
            </div>
            <div className="pt-2.5 border-t border-borderbrown-subtle text-xs text-cream-dim space-y-1">
              <div className="flex items-center gap-2"><Mail className="h-3.5 w-3.5" /> {e.email}</div>
              <div className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5" /> {e.location || "India"} · Reports to {e.reportingManagerName}</div>
            </div>
            <div className="flex items-center justify-end text-xs font-medium text-caramel-light pt-1">
              Open profile <ArrowRight className="ml-1 h-3.5 w-3.5" />
            </div>
          </Link>
        ))}
      </div>
    </PortalShell>
  );
}
