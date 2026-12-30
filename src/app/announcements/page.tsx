"use client";

import React, { useState } from "react";
import { Megaphone, Pin, Plus, X } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/ui/Badges";
import { usePortal } from "@/context/PortalContext";
import { ROLE_PERMISSIONS } from "@/lib/rbac";
import { Announcement } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export default function AnnouncementsPage() {
  const { currentUser, announcements, postAnnouncement } = usePortal();
  const perms = ROLE_PERMISSIONS[currentUser.role];
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [scope, setScope] = useState<Announcement["scope"]>("Company-wide");

  return (
    <PortalShell>
      <PageHeader
        eyebrow="Screen 09 · Company Notices"
        title="Announcements"
        description="Company-wide, team-specific, and project-specific updates from leadership."
        actions={
          perms.canPublishAnnouncements && (
            <button onClick={() => setShowModal(true)} className="nvd-btn-primary">
              <Plus className="h-4 w-4" /> Post Announcement
            </button>
          )
        }
      />

      <div className="space-y-4">
        {announcements.map((a) => (
          <div key={a.id} className="nvd-card p-6 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Megaphone className="h-4 w-4 text-caramel-light" />
                <StatusBadge tone="caramel">{a.scope}</StatusBadge>
                {a.pinned && (
                  <StatusBadge tone="info">
                    <Pin className="h-3 w-3" /> Pinned
                  </StatusBadge>
                )}
              </div>
              <span className="text-xs text-cream-dim">{formatDate(a.date)}</span>
            </div>
            <h2 className="font-serif text-xl text-cream">{a.title}</h2>
            <p className="text-sm text-cream-muted leading-relaxed">{a.body}</p>
            <div className="text-xs text-cream-dim pt-2 border-t border-borderbrown-subtle">
              Published by <strong className="text-cream">{a.author}</strong>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65">
          <div className="nvd-card w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl text-cream">New Announcement</h3>
              <button onClick={() => setShowModal(false)} className="text-cream-dim hover:text-cream">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!title.trim() || !body.trim()) return;
                postAnnouncement(title, body, scope);
                setTitle("");
                setBody("");
                setShowModal(false);
              }}
              className="space-y-3"
            >
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Announcement headline"
                className="nvd-input"
                required
              />
              <select
                value={scope}
                onChange={(e) => setScope(e.target.value as Announcement["scope"])}
                className="nvd-input"
              >
                <option value="Company-wide">Company-wide</option>
                <option value="Team">Team</option>
                <option value="Project">Project</option>
              </select>
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                rows={4}
                placeholder="Write clear update details..."
                className="nvd-input resize-none"
                required
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowModal(false)} className="nvd-btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="nvd-btn-primary">Publish</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PortalShell>
  );
}
