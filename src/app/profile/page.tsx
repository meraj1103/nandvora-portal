"use client";

import React, { useState } from "react";
import { CheckCircle2, Laptop, ShieldCheck } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { PageHeader } from "@/components/PageHeader";
import { RoleBadge, StatusBadge } from "@/components/ui/Badges";
import { usePortal } from "@/context/PortalContext";

export default function ProfileSettingsPage() {
  const { currentUser, activeSessionToken, updateEmployeeProfile } = usePortal();
  const [phone, setPhone] = useState(currentUser.phone || "");
  const [location, setLocation] = useState(currentUser.location || "");
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateEmployeeProfile(currentUser.id, { phone, location });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <PortalShell>
      <PageHeader
        eyebrow="Screens 04–05 · Account & Security"
        title="Profile and Personal Settings"
        description="Update permitted contact fields. Your permanent Employee ID, role, designation, and team are managed strictly by leadership."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="nvd-card p-6 space-y-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-caramel/40 bg-caramel-muted font-serif text-xl font-semibold text-caramel-light">
              {currentUser.avatarInitials}
            </div>
            <div>
              <h2 className="font-serif text-xl text-cream">{currentUser.name}</h2>
              <div className="font-mono text-xs text-caramel-light mt-0.5">
                {currentUser.employeeId}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <RoleBadge role={currentUser.role} />
            <StatusBadge tone="success">{currentUser.status}</StatusBadge>
          </div>
          <div className="text-xs text-cream-muted space-y-1.5 pt-3 border-t border-borderbrown-subtle">
            <div><strong className="text-cream">Designation:</strong> {currentUser.designation}</div>
            <div><strong className="text-cream">Team:</strong> {currentUser.teamName}</div>
            <div><strong className="text-cream">Email:</strong> {currentUser.email}</div>
            <div><strong className="text-cream">Reporting Manager:</strong> {currentUser.reportingManagerName}</div>
            <div><strong className="text-cream">Joined:</strong> {currentUser.joinedDate}</div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-5">
          <form onSubmit={handleSave} className="nvd-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl text-cream">Editable Contact Information</h3>
              {saved && (
                <span className="inline-flex items-center gap-1 text-xs text-[#9bc8a2]">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Saved
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-xs text-cream-muted">Phone Number</label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="nvd-input"
                  placeholder="+91 ..."
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-cream-muted">Location</label>
                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="nvd-input"
                  placeholder="City, Country"
                />
              </div>
            </div>
            <div className="flex justify-end">
              <button type="submit" className="nvd-btn-primary text-xs">
                Save Profile Updates
              </button>
            </div>
          </form>

          <div className="nvd-card p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <Laptop className="h-5 w-5 text-caramel-light" />
              <h3 className="font-serif text-xl text-cream">Single Active Session Policy</h3>
            </div>
            <p className="text-xs text-cream-muted leading-relaxed">
              Per PRD v1.2 Section 6, each employee account is limited to one active session. Logging in on a second device automatically invalidates the previous session.
            </p>
            <div className="rounded-xl border border-borderbrown bg-espresso-dark p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-sm font-medium text-cream">
                  {currentUser.activeSessionDevice || "Current Web Browser Session"}
                </div>
                <div className="font-mono text-xs text-cream-dim mt-0.5">
                  Token: {activeSessionToken} · Started {currentUser.activeSessionAt || "Today"}
                </div>
              </div>
              <StatusBadge tone="success">
                <ShieldCheck className="h-3 w-3" /> Active Device
              </StatusBadge>
            </div>
          </div>
        </div>
      </div>
    </PortalShell>
  );
}
