"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Calendar, Plus, Users, X } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/ui/Badges";
import { usePortal } from "@/context/PortalContext";
import { ROLE_PERMISSIONS } from "@/lib/rbac";
import { formatDate, isTaskOverdue } from "@/lib/utils";

export default function ProjectsPage() {
  const { currentUser, projects, tasks, teams, createProject } = usePortal();
  const perms = ROLE_PERMISSIONS[currentUser.role];

  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({
    code: `NVD-P0${projects.length + 1}`,
    name: "",
    description: "",
    objectivesText: "",
    teamId: teams[1]?.id || "team-eng",
    targetDate: "2027-03-15",
  });

  return (
    <PortalShell>
      <PageHeader
        eyebrow="Screens 16–17 & 21 · Project Operations"
        title="Projects & Reporting"
        description="Track active internal initiatives, objectives, team allocation, and live task progress across NANDVORA."
        actions={
          <>
            {perms.canCreateEmployeeDirectly && (
              <button onClick={() => setShowCreate(true)} className="nvd-btn-primary">
                <Plus className="h-4 w-4" /> New Project
              </button>
            )}
            <Link href="/tasks" className="nvd-btn-secondary">
              Open Task Board <ArrowRight className="h-4 w-4" />
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {projects.map((p) => {
          const pTasks = tasks.filter((t) => t.projectId === p.id);
          const overdueCount = pTasks.filter((t) => isTaskOverdue(t)).length;
          const liveProgress =
            pTasks.length > 0
              ? Math.round(
                  pTasks.reduce((sum, t) => sum + t.progress, 0) / pTasks.length
                )
              : p.progress;
          return (
            <div key={p.id} className="nvd-card p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="font-mono text-xs text-caramel-light mb-1">{p.code}</div>
                  <h2 className="font-serif text-xl text-cream">{p.name}</h2>
                </div>
                <StatusBadge
                  tone={
                    p.status === "Active"
                      ? "success"
                      : p.status === "Completed"
                      ? "caramel"
                      : "info"
                  }
                >
                  {p.status}
                </StatusBadge>
              </div>

              <p className="text-sm text-cream-muted leading-relaxed">{p.description}</p>

              <div className="rounded-lg bg-espresso-dark border border-borderbrown-subtle p-4">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-cream-dim mb-2">
                  Key Objectives
                </div>
                <ul className="space-y-1 text-xs text-cream-muted list-disc pl-4">
                  {p.objectives.map((obj) => (
                    <li key={obj}>{obj}</li>
                  ))}
                </ul>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-cream-muted">
                    Live Progress ({pTasks.length} linked tasks)
                  </span>
                  <span className="font-medium text-cream">{liveProgress}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-espresso-dark overflow-hidden">
                  <div
                    className="h-full bg-caramel rounded-full transition-all"
                    style={{ width: `${liveProgress}%` }}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-borderbrown-subtle text-xs text-cream-dim">
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5" /> Lead: <strong className="text-cream">{p.leaderName}</strong> ({p.memberIds.length} members)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" /> Target: {formatDate(p.targetDate)}
                </span>
                {overdueCount > 0 && (
                  <StatusBadge tone="danger">{overdueCount} overdue task</StatusBadge>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65">
          <div className="nvd-card w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl text-cream">Create Project</h3>
              <button onClick={() => setShowCreate(false)} className="text-cream-dim hover:text-cream">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!form.name.trim()) return;
                createProject({
                  name: form.name,
                  code: form.code,
                  description: form.description,
                  objectives: form.objectivesText
                    .split("\n")
                    .map((s) => s.trim())
                    .filter(Boolean),
                  teamId: form.teamId,
                  targetDate: form.targetDate,
                });
                setForm({
                  code: `NVD-P0${projects.length + 2}`,
                  name: "",
                  description: "",
                  objectivesText: "",
                  teamId: teams[1]?.id || "team-eng",
                  targetDate: "2027-03-15",
                });
                setShowCreate(false);
              }}
              className="space-y-3"
            >
              <div className="grid grid-cols-3 gap-3">
                <input
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value })}
                  className="nvd-input font-mono text-xs"
                  required
                />
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Project name"
                  className="nvd-input col-span-2"
                  required
                />
              </div>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={2}
                placeholder="Brief project scope"
                className="nvd-input resize-none"
                required
              />
              <textarea
                value={form.objectivesText}
                onChange={(e) => setForm({ ...form, objectivesText: e.target.value })}
                rows={2}
                placeholder="Objectives (one per line)"
                className="nvd-input resize-none text-xs"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={form.teamId}
                  onChange={(e) => setForm({ ...form, teamId: e.target.value })}
                  className="nvd-input"
                >
                  {teams.map((t) => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
                <input
                  type="date"
                  value={form.targetDate}
                  onChange={(e) => setForm({ ...form, targetDate: e.target.value })}
                  className="nvd-input"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowCreate(false)} className="nvd-btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="nvd-btn-primary">Create Project</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PortalShell>
  );
}
