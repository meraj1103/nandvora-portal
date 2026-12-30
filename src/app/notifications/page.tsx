"use client";

import React from "react";
import Link from "next/link";
import { Bell, CheckCheck } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/ui/Badges";
import { usePortal } from "@/context/PortalContext";
import { cn } from "@/lib/utils";

export default function NotificationsPage() {
  const { notifications, markNotificationRead, markAllNotificationsRead, unreadNotifications } = usePortal();

  return (
    <PortalShell>
      <PageHeader
        eyebrow="Screen 07 · Alerts & Updates"
        title="Notifications Centre"
        description="Account creations, invitations, approval decisions, weekly learning report uploads, and deadline alerts."
        actions={
          unreadNotifications > 0 && (
            <button onClick={markAllNotificationsRead} className="nvd-btn-secondary text-xs">
              <CheckCheck className="h-4 w-4" /> Mark all read
            </button>
          )
        }
      />

      <div className="space-y-3">
        {notifications.map((n) => (
          <Link
            key={n.id}
            href={n.href}
            onClick={() => markNotificationRead(n.id)}
            className={cn(
              "nvd-card p-4 sm:p-5 flex items-start justify-between gap-4 hover:border-caramel/60 transition-colors",
              !n.read && "border-caramel/40 bg-mocha-light/60"
            )}
          >
            <div className="flex items-start gap-3.5 min-w-0">
              <div
                className={cn(
                  "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border",
                  !n.read
                    ? "border-caramel/40 bg-caramel-muted text-caramel-light"
                    : "border-borderbrown bg-espresso-dark text-cream-dim"
                )}
              >
                <Bell className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="text-sm font-medium text-cream">{n.title}</span>
                  <StatusBadge tone="neutral">{n.category}</StatusBadge>
                  {!n.read && <StatusBadge tone="caramel">New</StatusBadge>}
                </div>
                <p className="text-xs text-cream-muted">{n.message}</p>
              </div>
            </div>
            <span className="text-[11px] text-cream-dim whitespace-nowrap shrink-0">
              {n.timestamp}
            </span>
          </Link>
        ))}
      </div>
    </PortalShell>
  );
}
