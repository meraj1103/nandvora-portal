"use client";

import React from "react";
import { Lock } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/ui/Badges";

export default function LeaveLockedPage() {
  return (
    <PortalShell>
      <PageHeader
        eyebrow="Future Phase Module"
        title="Leave and Holiday Management"
        description="This entry remains visible in the portal navigation per PRD v1.2 Section 13."
      />

      <div className="nvd-card max-w-2xl mx-auto p-10 text-center space-y-4 mt-8">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-borderbrown bg-espresso-dark text-caramel-light">
          <Lock className="h-6 w-6" />
        </div>
        <StatusBadge tone="locked">Reserved Module</StatusBadge>
        <h2 className="font-serif text-3xl text-cream">Locked for Now</h2>
        <p className="text-sm text-cream-muted max-w-md mx-auto leading-relaxed">
          Leave requests, leave-balance processing, and holiday calendars are deferred to a future release phase. No active leave backend or approval workflow is enabled in this MVP baseline.
        </p>
      </div>
    </PortalShell>
  );
}
