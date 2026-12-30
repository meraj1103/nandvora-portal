"use client";

import React from "react";
import { Calendar, Users, Video } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/ui/Badges";
import { usePortal } from "@/context/PortalContext";
import { formatDate } from "@/lib/utils";

export default function MeetingsPage() {
  const { meetings } = usePortal();

  return (
    <PortalShell>
      <PageHeader
        eyebrow="Screen 31 · Revised Numbering"
        title="Meetings Management"
        description="Retained from original Screen 32 and renumbered to Screen 31 in PRD v1.2. Task discussions and operational alignment live here instead of comment threads."
      />

      <div className="space-y-4">
        {meetings.map((m) => (
          <div key={m.id} className="nvd-card p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-serif text-xl text-cream">{m.title}</h2>
                <div className="mt-1.5 flex flex-wrap items-center gap-4 text-xs text-cream-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-caramel-light" />
                    {formatDate(m.date)} · {m.time}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Video className="h-3.5 w-3.5 text-caramel-light" />
                    {m.mode}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-caramel-light" />
                    {m.participants.length} participants
                  </span>
                </div>
              </div>
              <StatusBadge tone="caramel">Organizer: {m.organizer}</StatusBadge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-lg bg-espresso-dark border border-borderbrown-subtle p-4">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-cream-dim mb-2">
                  Agenda
                </div>
                <ul className="list-disc pl-4 space-y-1 text-xs text-cream-muted">
                  {m.agenda.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-lg bg-espresso-dark border border-borderbrown-subtle p-4 space-y-3">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-cream-dim mb-1">
                    Participants
                  </div>
                  <p className="text-xs text-cream-muted">{m.participants.join(", ")}</p>
                </div>
                {m.decisions && m.decisions.length > 0 && (
                  <div className="pt-2 border-t border-borderbrown-subtle">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#9bc8a2] mb-1">
                      Decisions
                    </div>
                    {m.decisions.map((d) => (
                      <p key={d} className="text-xs text-cream-muted">• {d}</p>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </PortalShell>
  );
}
