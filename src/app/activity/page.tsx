"use client";

import React from "react";
import { Activity } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/ui/Badges";
import { usePortal } from "@/context/PortalContext";

export default function ActivityCentrePage() {
  const { currentUser, activity } = usePortal();

  const visible = activity.filter((a) =>
    a.restricted ? currentUser.role === "founder" || currentUser.role === "management" || currentUser.role === "team_leader" : true
  );

  return (
    <PortalShell>
      <PageHeader
        eyebrow="Screen 10 · Chronological Feed"
        title="Activity Centre"
        description="Authorized operational feed across documents, tasks, learning, and approvals."
      />
      <div className="nvd-card divide-y divide-borderbrown-subtle">
        {visible.map((item) => (
          <div key={item.id} className="p-4 sm:p-5 flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-espresso-dark border border-borderbrown text-caramel-light">
                <Activity className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm text-cream-muted">
                  <strong className="text-cream">{item.actor}</strong> {item.summary}
                </p>
                <div className="mt-1 flex items-center gap-2">
                  <StatusBadge tone="neutral">{item.module}</StatusBadge>
                  {item.restricted && <StatusBadge tone="warning">Authorized View</StatusBadge>}
                </div>
              </div>
            </div>
            <span className="text-xs text-cream-dim whitespace-nowrap">{item.timestamp}</span>
          </div>
        ))}
      </div>
    </PortalShell>
  );
}
