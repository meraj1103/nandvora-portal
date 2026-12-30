"use client";

import React from "react";
import { Calendar as CalendarIcon } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/ui/Badges";
import { usePortal } from "@/context/PortalContext";
import { formatDate } from "@/lib/utils";

export default function CalendarPage() {
  const { calendar } = usePortal();

  return (
    <PortalShell>
      <PageHeader
        eyebrow="Screen 08 · Schedule Overview"
        title="Company Calendar"
        description="Meetings, task deadlines, LMS assignment dates, and company milestones."
      />
      <div className="space-y-3">
        {calendar.map((ev) => (
          <div key={ev.id} className="nvd-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-caramel/35 bg-caramel-muted text-caramel-light">
                <CalendarIcon className="h-4 w-4" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-0.5">
                  <span className="text-sm font-medium text-cream">{ev.title}</span>
                  <StatusBadge
                    tone={
                      ev.type === "Deadline"
                        ? "danger"
                        : ev.type === "Learning"
                        ? "caramel"
                        : ev.type === "Meeting"
                        ? "info"
                        : "success"
                    }
                  >
                    {ev.type}
                  </StatusBadge>
                </div>
                <p className="text-xs text-cream-muted">{ev.detail}</p>
              </div>
            </div>
            <div className="font-mono text-xs text-caramel-light whitespace-nowrap pl-13 sm:pl-0">
              {formatDate(ev.date)}
            </div>
          </div>
        ))}
      </div>
    </PortalShell>
  );
}
