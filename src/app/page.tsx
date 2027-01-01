"use client";

import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  FileBarChart2,
  FolderKanban,
  ShieldCheck,
  Users,
} from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { PageHeader } from "@/components/PageHeader";
import { ApprovalStatusBadge, StatusBadge, TaskStatusBadge } from "@/components/ui/Badges";
import { usePortal } from "@/context/PortalContext";
import { ROLE_LABELS, ROLE_PERMISSIONS } from "@/lib/rbac";
import { formatDate, isTaskOverdue } from "@/lib/utils";

export default function DashboardPage() {
  const {
    currentUser,
    employees,
    projects,
    tasks,
    courses,
    approvals,
    weeklyReports,
    announcements,
    activeSessionToken,
  } = usePortal();

  const perms = ROLE_PERMISSIONS[currentUser.role];
  const pendingApprovals = approvals.filter((a) => a.status === "Pending");
  const overdueTasks = tasks.filter((t) => isTaskOverdue(t));
  const activeEmployees = employees.filter((e) => e.status === "Active");
  const latestReport = weeklyReports[0];

  return (
    <PortalShell>
      <PageHeader
        eyebrow={`${ROLE_LABELS[currentUser.role]} Workspace · Session ${activeSessionToken}`}
        title={`Welcome back, ${currentUser.name.split(" ")[0]}`}
        description="Structured overview of your active courses, approvals, project deadlines, and organizational updates."
        actions={
          <>
            <Link href="/learning" className="nvd-btn-primary">
              <BookOpen className="h-4 w-4" />
              Open Learning Centre
            </Link>
            <Link href="/approvals" className="nvd-btn-secondary">
              <ShieldCheck className="h-4 w-4" />
              Approval Centre
            </Link>
          </>
        }
      />

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
        <div className="nvd-card p-6">
          <div className="flex items-center justify-between text-cream-muted mb-3">
            <span className="text-xs font-medium uppercase tracking-wider">Active Projects</span>
            <FolderKanban className="h-4 w-4 text-caramel-light" />
          </div>
          <div className="font-serif text-3xl text-cream">{projects.filter((p) => p.status === "Active").length}</div>
          <div className="mt-1 text-xs text-cream-dim">
            {projects.length} total tracked in directory
          </div>
        </div>

        <div className="nvd-card p-6">
          <div className="flex items-center justify-between text-cream-muted mb-3">
            <span className="text-xs font-medium uppercase tracking-wider">Pending Approvals</span>
            <ShieldCheck className="h-4 w-4 text-[#ebd08c]" />
          </div>
          <div className="font-serif text-3xl text-cream">{pendingApprovals.length}</div>
          <div className="mt-1 text-xs text-cream-dim">
            Strictly Pending / Approved / Rejected
          </div>
        </div>

        <div className="nvd-card p-6">
          <div className="flex items-center justify-between text-cream-muted mb-3">
            <span className="text-xs font-medium uppercase tracking-wider">Past Deadline Tasks</span>
            <AlertTriangle className="h-4 w-4 text-[#ea9a92]" />
          </div>
          <div className="font-serif text-3xl text-cream">{overdueTasks.length}</div>
          <div className="mt-1 text-xs text-cream-dim">
            Overdue label only (status unchanged)
          </div>
        </div>

        <div className="nvd-card p-6">
          <div className="flex items-center justify-between text-cream-muted mb-3">
            <span className="text-xs font-medium uppercase tracking-wider">
              {perms.canViewWeeklyLearningReports ? "Active Team Members" : "Enrolled Courses"}
            </span>
            {perms.canViewWeeklyLearningReports ? (
              <Users className="h-4 w-4 text-[#9bc8a2]" />
            ) : (
              <BookOpen className="h-4 w-4 text-[#9bc8a2]" />
            )}
          </div>
          <div className="font-serif text-3xl text-cream">
            {perms.canViewWeeklyLearningReports ? activeEmployees.length : courses.length}
          </div>
          <div className="mt-1 text-xs text-cream-dim">
            {perms.canViewWeeklyLearningReports
              ? `${employees.filter((e) => e.status === "Invited").length} invitation pending`
              : "Structured 3-tab LMS courses"}
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
        {/* Left 2 Columns: Moodle-Style Course Overview + Tasks */}
        <div className="lg:col-span-2 space-y-7">
          {/* Learning Centre Quick Cards */}
          <section className="nvd-card p-6 sm:p-7">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-serif text-xl text-cream">
                  {currentUser.role === "founder"
                    ? "Weekly Learning Reports (Founder View)"
                    : "My Courses — Learning Centre"}
                </h2>
                <p className="text-xs text-cream-muted mt-0.5">
                  {currentUser.role === "founder"
                    ? "Per PRD v1.2, Founder reviews uploaded weekly learning reports."
                    : "Resume structured modules, resources, and course assignments."}
                </p>
              </div>
              <Link
                href="/learning"
                className="inline-flex items-center gap-1 text-xs font-medium text-caramel-light hover:underline"
              >
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {currentUser.role === "founder" && latestReport ? (
              <div className="rounded-xl border border-borderbrown bg-espresso-dark p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-caramel-muted text-caramel-light border border-caramel/30">
                      <FileBarChart2 className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-cream">{latestReport.weekLabel}</div>
                      <div className="text-xs text-cream-dim">
                        Uploaded by {latestReport.uploadedBy} · {latestReport.uploadedAt}
                      </div>
                    </div>
                  </div>
                  <StatusBadge tone="caramel">{latestReport.completionAvg}% Avg Completion</StatusBadge>
                </div>
                <p className="text-sm text-cream-muted leading-relaxed">{latestReport.summary}</p>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-borderbrown-subtle text-xs">
                  <span className="text-cream-dim">File: {latestReport.fileName}</span>
                  <span className="text-[#ebd08c]">Flag: {latestReport.flaggedItems}</span>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {courses.slice(0, 2).map((course) => {
                  const totalRes = course.modules.reduce((acc, m) => acc + m.resources.length, 0);
                  const doneRes = course.modules.reduce(
                    (acc, m) => acc + m.resources.filter((r) => r.completed).length,
                    0
                  );
                  return (
                    <Link
                      key={course.id}
                      href={`/learning/${course.id}`}
                      className="group rounded-xl border border-borderbrown bg-espresso-dark p-4 hover:border-caramel/60 transition-all flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="font-mono text-[11px] text-caramel-light">
                            {course.code}
                          </span>
                          <StatusBadge tone="neutral">{course.category}</StatusBadge>
                        </div>
                        <h3 className="text-sm font-semibold text-cream group-hover:text-caramel-light transition-colors leading-snug">
                          {course.title}
                        </h3>
                        <p className="mt-1.5 text-xs text-cream-dim line-clamp-2">
                          Instructor: {course.instructor} · {course.modules.length} modules
                        </p>
                      </div>
                      <div className="mt-4 pt-3 border-t border-borderbrown-subtle">
                        <div className="flex items-center justify-between text-[11px] text-cream-muted mb-1.5">
                          <span>{doneRes}/{totalRes} items complete</span>
                          <span className="font-medium text-cream">{course.completionRate}%</span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-mocha overflow-hidden">
                          <div
                            className="h-full rounded-full bg-caramel transition-all"
                            style={{ width: `${course.completionRate}%` }}
                          />
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>

          {/* Active Tasks Snapshot */}
          <section className="nvd-card overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-borderbrown">
              <div>
                <h2 className="font-serif text-xl text-cream">Tasks & Deadlines</h2>
                <p className="text-xs text-cream-muted mt-0.5">
                  Tasks display an Overdue badge when past deadline without changing status.
                </p>
              </div>
              <Link
                href="/tasks"
                className="inline-flex items-center gap-1 text-xs font-medium text-caramel-light hover:underline"
              >
                Task board <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {/* Mobile Card View (no sideways scroll) */}
            <div className="md:hidden divide-y divide-borderbrown-subtle">
              {tasks.slice(0, 4).map((t) => {
                const overdue = isTaskOverdue(t);
                return (
                  <div key={t.id} className="p-4 space-y-2">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-medium text-sm text-cream">{t.title}</div>
                        <div className="text-xs text-cream-dim">{t.projectName}</div>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <TaskStatusBadge status={t.status} />
                      {overdue && (
                        <StatusBadge tone="danger">
                          <Clock className="h-3 w-3" /> Overdue
                        </StatusBadge>
                      )}
                    </div>
                    <div className="flex items-center justify-between text-xs text-cream-muted pt-1">
                      <span>{t.assigneeName}</span>
                      <span>{formatDate(t.deadline)}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="nvd-table-head">
                  <tr>
                    <th className="px-5 py-3">Task</th>
                    <th className="px-4 py-3">Assignee</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Deadline</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-borderbrown-subtle">
                  {tasks.slice(0, 4).map((t) => {
                    const overdue = isTaskOverdue(t);
                    return (
                      <tr key={t.id} className="hover:bg-mocha-light/40 transition-colors">
                        <td className="px-5 py-3.5">
                          <div className="font-medium text-cream">{t.title}</div>
                          <div className="text-xs text-cream-dim">{t.projectName}</div>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-cream-muted whitespace-nowrap">
                          {t.assigneeName}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <TaskStatusBadge status={t.status} />
                            {overdue && (
                              <StatusBadge tone="danger">
                                <Clock className="h-3 w-3" /> Overdue
                              </StatusBadge>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-cream-muted whitespace-nowrap">
                          {formatDate(t.deadline)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Right Column: Approval Centre + Announcements */}
        <div className="space-y-6">
          <section className="nvd-card p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif text-lg text-cream">Approval Queue</h2>
              <Link href="/approvals" className="text-xs text-caramel-light hover:underline">
                Open centre
              </Link>
            </div>
            <div className="space-y-3">
              {approvals.slice(0, 3).map((apr) => (
                <Link
                  key={apr.id}
                  href="/approvals"
                  className="block rounded-lg border border-borderbrown-subtle bg-espresso-dark p-3 hover:border-caramel/50 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-mono text-[10px] text-cream-dim">{apr.requestCode}</span>
                    <ApprovalStatusBadge status={apr.status} />
                  </div>
                  <div className="text-xs font-medium text-cream leading-snug">{apr.title}</div>
                  <div className="mt-1.5 text-[11px] text-cream-dim">
                    {apr.requesterName} · {apr.classification}
                  </div>
                </Link>
              ))}
            </div>
          </section>

          <section className="nvd-card p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif text-lg text-cream">Announcements</h2>
              <Link href="/announcements" className="text-xs text-caramel-light hover:underline">
                All notices
              </Link>
            </div>
            <div className="space-y-3">
              {announcements.slice(0, 3).map((ann) => (
                <div
                  key={ann.id}
                  className="rounded-lg border border-borderbrown-subtle bg-espresso-dark p-3"
                >
                  <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-caramel-light mb-1">
                    <CheckCircle2 className="h-3 w-3" /> {ann.scope}
                  </div>
                  <div className="text-xs font-medium text-cream">{ann.title}</div>
                  <p className="mt-1 text-[11px] text-cream-dim line-clamp-2">{ann.body}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </PortalShell>
  );
}
