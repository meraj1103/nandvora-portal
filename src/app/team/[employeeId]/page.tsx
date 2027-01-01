"use client";

import React, { use } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  CheckSquare,
  Clock,
  FolderKanban,
  Laptop,
  Mail,
  MapPin,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import {
  ApprovalStatusBadge,
  RoleBadge,
  StatusBadge,
  TaskStatusBadge,
} from "@/components/ui/Badges";
import { usePortal } from "@/context/PortalContext";
import { ROLE_LABELS, ROLE_PERMISSIONS } from "@/lib/rbac";
import { formatDate, isTaskOverdue } from "@/lib/utils";

export default function TeamMemberProfilePage({
  params,
}: {
  params: Promise<{ employeeId: string }>;
}) {
  const { employeeId } = use(params);
  const {
    currentUser,
    employees,
    projects,
    tasks,
    courses,
    approvals,
    performance,
  } = usePortal();

  const perms = ROLE_PERMISSIONS[currentUser.role];
  const member =
    employees.find(
      (e) =>
        e.id === employeeId ||
        e.employeeId.toLowerCase() === decodeURIComponent(employeeId).toLowerCase()
    ) || employees[0];

  const memberProjects = projects.filter(
    (p) =>
      p.ownerId === member.id ||
      p.leaderId === member.id ||
      p.memberIds.includes(member.id)
  );
  const memberTasks = tasks.filter((t) => t.assigneeId === member.id);
  const memberApprovals = approvals.filter(
    (a) => a.requesterId === member.id || a.assignedApproverName === member.name
  );
  const memberCourses = courses.filter(
    (c) =>
      c.instructor === member.name || c.assignedRoles.includes(member.role)
  );
  const memberPerf = performance.find((p) => p.employeeId === member.id);
  const canSeePerf = perms.canViewAttendanceTeam || currentUser.id === member.id;

  return (
    <PortalShell>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/team"
          className="inline-flex items-center gap-1.5 text-xs text-cream-muted hover:text-caramel-light transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Team Directory
        </Link>
        <span className="font-mono text-[11px] text-cream-dim">
          Screen 12 · {member.employeeId}
        </span>
      </div>

      {/* Member Hero Card */}
      <section className="nvd-card p-6 sm:p-8 mb-7">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-5">
            <div className="flex h-16 w-16 sm:h-20 sm:w-20 shrink-0 items-center justify-center rounded-2xl border border-caramel/40 bg-caramel-muted font-serif text-2xl sm:text-3xl font-semibold text-caramel-light">
              {member.avatarInitials}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <RoleBadge role={member.role} />
                <StatusBadge
                  tone={
                    member.status === "Active"
                      ? "success"
                      : member.status === "Invited"
                      ? "warning"
                      : "danger"
                  }
                >
                  {member.status}
                </StatusBadge>
              </div>
              <h1 className="font-serif text-3xl text-cream leading-tight">
                {member.name}
              </h1>
              <p className="text-sm text-cream-muted mt-0.5">
                {member.designation} · {member.teamName}
              </p>
              <div className="font-mono text-xs text-caramel-light mt-1.5">
                {member.employeeId}
              </div>
            </div>
          </div>

          <div className="w-full md:w-auto md:min-w-[240px] rounded-xl border border-borderbrown bg-espresso-dark p-4 text-xs space-y-1.5">
            <div className="flex items-center gap-2 text-cream-muted">
              <Mail className="h-3.5 w-3.5 text-caramel-light" />
              <span>{member.email}</span>
            </div>
            <div className="flex items-center gap-2 text-cream-muted">
              <MapPin className="h-3.5 w-3.5 text-caramel-light" />
              <span>{member.location || "India"} · Joined {formatDate(member.joinedDate)}</span>
            </div>
            <div className="flex items-center gap-2 text-cream-muted">
              <ShieldCheck className="h-3.5 w-3.5 text-caramel-light" />
              <span>Reports to <strong className="text-cream">{member.reportingManagerName}</strong></span>
            </div>
            <div className="flex items-center gap-2 text-cream-muted">
              <Laptop className="h-3.5 w-3.5 text-caramel-light" />
              <span>
                {member.activeSessionDevice ? "1 active session" : "No active session"}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
        {/* Left 2 Columns: Tasks + Projects */}
        <div className="lg:col-span-2 space-y-7">
          {/* Assigned Tasks */}
          <section className="nvd-card overflow-hidden">
            <div className="px-6 py-4 border-b border-borderbrown flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <CheckSquare className="h-4 w-4 text-caramel-light" />
                <h2 className="font-serif text-xl text-cream">Assigned Tasks</h2>
              </div>
              <StatusBadge tone="neutral">{memberTasks.length} tasks</StatusBadge>
            </div>
            <div className="divide-y divide-borderbrown-subtle">
              {memberTasks.map((t) => {
                const overdue = isTaskOverdue(t);
                return (
                  <div
                    key={t.id}
                    className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-sm font-medium text-cream">{t.title}</div>
                      <div className="text-xs text-cream-dim mt-0.5">
                        {t.projectName} · Assigned by {t.assignerName}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <TaskStatusBadge status={t.status} />
                      {overdue && (
                        <StatusBadge tone="danger">
                          <Clock className="h-3 w-3" /> Overdue
                        </StatusBadge>
                      )}
                      <span className="text-xs text-cream-dim">{formatDate(t.deadline)}</span>
                    </div>
                  </div>
                );
              })}
              {memberTasks.length === 0 && (
                <div className="px-6 py-8 text-center text-sm text-cream-muted">
                  No tasks currently assigned to {member.name}.
                </div>
              )}
            </div>
          </section>

          {/* Projects */}
          <section className="nvd-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <FolderKanban className="h-4 w-4 text-caramel-light" />
                <h2 className="font-serif text-xl text-cream">Projects</h2>
              </div>
              <Link href="/projects" className="text-xs text-caramel-light hover:underline">
                View all
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {memberProjects.map((p) => (
                <div
                  key={p.id}
                  className="rounded-xl border border-borderbrown bg-espresso-dark p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-caramel-light">{p.code}</span>
                    <StatusBadge tone="success">{p.status}</StatusBadge>
                  </div>
                  <div className="text-sm font-medium text-cream">{p.name}</div>
                  <div className="text-xs text-cream-dim">
                    {p.leaderId === member.id
                      ? "Team Leader"
                      : p.ownerId === member.id
                      ? "Project Owner"
                      : "Member"}
                  </div>
                </div>
              ))}
              {memberProjects.length === 0 && (
                <p className="text-sm text-cream-muted">No linked projects yet.</p>
              )}
            </div>
          </section>
        </div>

        {/* Right Column: Performance + Learning + Approvals */}
        <div className="space-y-7">
          {canSeePerf && memberPerf && (
            <section className="nvd-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-caramel-light" />
                  <h2 className="font-serif text-lg text-cream">Performance</h2>
                </div>
                <span className="text-xs text-cream-dim">{memberPerf.period}</span>
              </div>
              <div className="space-y-3 text-xs">
                {[
                  { label: "Task Completion", val: memberPerf.taskCompletion },
                  { label: "Quality", val: memberPerf.quality },
                  { label: "Timeliness", val: memberPerf.timeliness },
                  { label: "Learning", val: memberPerf.learning },
                ].map((m) => (
                  <div key={m.label}>
                    <div className="flex justify-between mb-1 text-cream-muted">
                      <span>{m.label}</span>
                      <span className="text-cream font-medium">{m.val}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-espresso-dark overflow-hidden">
                      <div className="h-full bg-caramel" style={{ width: `${m.val}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-cream-dim pt-2 border-t border-borderbrown-subtle">
                {memberPerf.reviewerNote}
              </p>
            </section>
          )}

          <section className="nvd-card p-6 space-y-3">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-caramel-light" />
              <h2 className="font-serif text-lg text-cream">Learning Tracks</h2>
            </div>
            <div className="space-y-2.5">
              {memberCourses.map((c) => (
                <Link
                  key={c.id}
                  href={`/learning/${c.id}`}
                  className="block rounded-lg border border-borderbrown-subtle bg-espresso-dark p-3 hover:border-caramel/60 transition-colors"
                >
                  <div className="font-mono text-[10px] text-caramel-light">{c.code}</div>
                  <div className="text-xs font-medium text-cream mt-0.5">{c.title}</div>
                  <div className="text-[11px] text-cream-dim mt-0.5">
                    {c.instructor === member.name ? "Instructor" : ROLE_LABELS[member.role]}
                  </div>
                </Link>
              ))}
              {memberCourses.length === 0 && (
                <p className="text-xs text-cream-dim">No assigned courses yet.</p>
              )}
            </div>
          </section>

          <section className="nvd-card p-6 space-y-3">
            <h2 className="font-serif text-lg text-cream">Recent Approvals</h2>
            <div className="space-y-2.5">
              {memberApprovals.map((a) => (
                <Link
                  key={a.id}
                  href="/approvals"
                  className="block rounded-lg border border-borderbrown-subtle bg-espresso-dark p-3 hover:border-caramel/60 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-mono text-[10px] text-cream-dim">{a.requestCode}</span>
                    <ApprovalStatusBadge status={a.status} />
                  </div>
                  <div className="text-xs text-cream">{a.title}</div>
                </Link>
              ))}
              {memberApprovals.length === 0 && (
                <p className="text-xs text-cream-dim">No approval activity yet.</p>
              )}
            </div>
          </section>
        </div>
      </div>
    </PortalShell>
  );
}
