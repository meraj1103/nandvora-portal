"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  FileBarChart2,
  Layers,
  Plus,
  Search,
  Upload,
  Users,
  X,
} from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/ui/Badges";
import { usePortal } from "@/context/PortalContext";
import { ROLE_PERMISSIONS } from "@/lib/rbac";

export default function LearningCentrePage() {
  const {
    currentUser,
    courses,
    weeklyReports,
    createCourse,
    uploadWeeklyReport,
    employees,
  } = usePortal();
  const perms = ROLE_PERMISSIONS[currentUser.role];

  const [query, setQuery] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);

  const [newCourse, setNewCourse] = useState({
    code: "NVD-301",
    title: "",
    category: "Operations",
    duration: "3 Weeks · 9 Hours",
    description: "",
  });

  const [reportForm, setReportForm] = useState({
    weekLabel: "Week 1 · Dec 30 – Jan 5, 2027",
    summary: "",
    completionAvg: 68,
    activeLearners: 7,
    flaggedItems: "",
    fileName: "NANDVORA_Learning_Report_W01_2027.pdf",
  });

  const filtered = courses.filter(
    (c) =>
      c.title.toLowerCase().includes(query.toLowerCase()) ||
      c.code.toLowerCase().includes(query.toLowerCase()) ||
      c.category.toLowerCase().includes(query.toLowerCase())
  );

  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourse.title.trim()) return;
    createCourse(newCourse);
    setNewCourse({
      code: `NVD-${Math.floor(300 + Math.random() * 90)}`,
      title: "",
      category: "Operations",
      duration: "3 Weeks · 9 Hours",
      description: "",
    });
    setShowCreateModal(false);
  };

  const handleUploadReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportForm.summary.trim()) return;
    uploadWeeklyReport(reportForm);
    setReportForm((r) => ({ ...r, summary: "", flaggedItems: "" }));
    setShowReportModal(false);
  };

  return (
    <PortalShell>
      <PageHeader
        eyebrow="Screen 22 · Structured LMS Directory"
        title="Learning Centre"
        description={
          currentUser.role === "founder"
            ? "Founder view displays uploaded weekly learning reports per PRD v1.2 Section 10.4. Routine individual learning progress stays with Team Leaders and Management."
            : "Select any course to open its Moodle-style workspace with Course Details, expandable Course Content modules, and Assignments."
        }
        actions={
          <>
            {perms.canUploadWeeklyLearningReports && (
              <button
                onClick={() => setShowReportModal(true)}
                className="nvd-btn-secondary"
              >
                <Upload className="h-4 w-4" />
                Upload Weekly Report
              </button>
            )}
            {perms.canManageCourses && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="nvd-btn-primary"
              >
                <Plus className="h-4 w-4" />
                Create Course
              </button>
            )}
          </>
        }
      />

      {/* Weekly Learning Reports Section (Founder & Management) */}
      {(perms.canViewWeeklyLearningReports || perms.canUploadWeeklyLearningReports) && (
        <section className="mb-8 nvd-card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-caramel/40 bg-caramel-muted text-caramel-light">
                <FileBarChart2 className="h-4 w-4" />
              </div>
              <div>
                <h2 className="font-serif text-xl text-cream">Weekly Uploaded Learning Reports</h2>
                <p className="text-xs text-cream-dim">
                  Prepared by Management using Team Leader progress updates
                </p>
              </div>
            </div>
            <StatusBadge tone="caramel">{weeklyReports.length} Reports Archived</StatusBadge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {weeklyReports.map((rep) => (
              <div
                key={rep.id}
                className="rounded-xl border border-borderbrown bg-espresso-dark p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="text-sm font-medium text-cream">{rep.weekLabel}</div>
                  <StatusBadge tone="success">{rep.completionAvg}% Avg</StatusBadge>
                </div>
                <p className="text-xs text-cream-muted leading-relaxed">{rep.summary}</p>
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-borderbrown-subtle text-[11px] text-cream-dim">
                  <span>Active learners: <strong className="text-cream">{rep.activeLearners}</strong></span>
                  <span>By: <strong className="text-cream">{rep.uploadedBy}</strong></span>
                  <span className="col-span-2 truncate font-mono text-[10px]">
                    Attachment: {rep.fileName}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Search & Course Cards */}
      <div className="mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative max-w-sm w-full">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-cream-dim" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter courses by code, title, category..."
            className="nvd-input pl-9 py-2"
          />
        </div>
        <div className="text-xs text-cream-dim">
          Showing {filtered.length} of {courses.length} published courses
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filtered.map((course) => {
          const totalResources = course.modules.reduce(
            (sum, m) => sum + m.resources.length,
            0
          );
          return (
            <Link
              key={course.id}
              href={`/learning/${course.id}`}
              className="group nvd-card overflow-hidden hover:border-caramel/65 transition-all flex flex-col"
            >
              {/* Subtle architectural header stripe */}
              <div className="relative h-28 bg-espresso-dark border-b border-borderbrown p-5 flex flex-col justify-between overflow-hidden">
                <div
                  className="pointer-events-none absolute inset-0 opacity-20"
                  style={{
                    backgroundImage:
                      "linear-gradient(125deg, rgba(198,139,89,0.22) 0%, transparent 55%)",
                  }}
                />
                <div className="relative z-10 flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-medium text-caramel-light">
                    {course.code}
                  </span>
                  <StatusBadge tone="neutral">{course.category}</StatusBadge>
                </div>
                <div className="relative z-10 flex items-center gap-2 text-xs text-cream-muted">
                  <BookOpen className="h-3.5 w-3.5 text-caramel" />
                  <span>{course.duration}</span>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-serif text-lg text-cream group-hover:text-caramel-light transition-colors leading-snug">
                    {course.title}
                  </h3>
                  <p className="mt-2 text-xs text-cream-muted line-clamp-2 leading-relaxed">
                    {course.description}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-cream-dim">
                    <span className="inline-flex items-center gap-1">
                      <Layers className="h-3.5 w-3.5" /> {course.modules.length} modules · {totalResources} items
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" /> {course.enrolledCount} enrolled
                    </span>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-borderbrown-subtle">
                  {currentUser.role !== "founder" && (
                    <div className="mb-3">
                      <div className="flex justify-between text-[11px] mb-1">
                        <span className="text-cream-muted">Course Progress</span>
                        <span className="font-medium text-cream">{course.completionRate}%</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-espresso-dark overflow-hidden">
                        <div
                          className="h-full rounded-full bg-caramel transition-all"
                          style={{ width: `${course.completionRate}%` }}
                        />
                      </div>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-cream-dim truncate">{course.instructor}</span>
                    <span className="inline-flex items-center gap-1 font-medium text-caramel-light">
                      Open Course <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Team Leader / Management Detailed Learner Monitoring Table */}
      {perms.canViewDetailedLearningProgress && (
        <section className="mt-8 nvd-card overflow-hidden">
          <div className="px-5 py-4 border-b border-borderbrown flex items-center justify-between">
            <div>
              <h2 className="font-serif text-lg text-cream">Learner Progress Monitoring</h2>
              <p className="text-xs text-cream-dim">
                Visible to Team Leaders & Management only (restricted from Founder routine view).
              </p>
            </div>
            <StatusBadge tone="info">Monitoring Active</StatusBadge>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="nvd-table-head">
                <tr>
                  <th className="px-5 py-3">Employee</th>
                  <th className="px-4 py-3">Team</th>
                  <th className="px-4 py-3">Assigned Track</th>
                  <th className="px-4 py-3">Progress</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderbrown-subtle">
                {employees
                  .filter((e) => e.role === "team_member" || e.role === "intern")
                  .map((emp, i) => {
                    const pct = [78, 62, 54, 15][i % 4];
                    return (
                      <tr key={emp.id} className="hover:bg-mocha-light/30">
                        <td className="px-5 py-3">
                          <div className="font-medium text-cream">{emp.name}</div>
                          <div className="font-mono text-[10px] text-cream-dim">{emp.employeeId}</div>
                        </td>
                        <td className="px-4 py-3 text-xs text-cream-muted">{emp.teamName}</td>
                        <td className="px-4 py-3 text-xs text-cream-muted">NVD-101 Foundations</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3 min-w-[140px]">
                            <div className="h-1.5 flex-1 rounded-full bg-espresso-dark overflow-hidden">
                              <div className="h-full bg-caramel" style={{ width: `${pct}%` }} />
                            </div>
                            <span className="text-xs font-medium text-cream w-9 text-right">
                              {pct}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Create Course Modal (No Code Changes Required) */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-[2px]">
          <div className="nvd-card w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl text-cream">Create New Course</h3>
              <button onClick={() => setShowCreateModal(false)} className="text-cream-dim hover:text-cream">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateCourse} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs text-cream-muted">Course Code</label>
                  <input
                    value={newCourse.code}
                    onChange={(e) => setNewCourse({ ...newCourse, code: e.target.value })}
                    className="nvd-input font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-cream-muted">Category</label>
                  <input
                    value={newCourse.category}
                    onChange={(e) => setNewCourse({ ...newCourse, category: e.target.value })}
                    className="nvd-input"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs text-cream-muted">Course Title</label>
                <input
                  value={newCourse.title}
                  onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
                  placeholder="e.g. Client Delivery Standards"
                  className="nvd-input"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-cream-muted">Duration</label>
                <input
                  value={newCourse.duration}
                  onChange={(e) => setNewCourse({ ...newCourse, duration: e.target.value })}
                  className="nvd-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-cream-muted">Description</label>
                <textarea
                  value={newCourse.description}
                  onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })}
                  rows={3}
                  className="nvd-input resize-none"
                  required
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowCreateModal(false)} className="nvd-btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="nvd-btn-primary">
                  Publish Course
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Upload Weekly Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-[2px]">
          <div className="nvd-card w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl text-cream">Upload Weekly Learning Report</h3>
              <button onClick={() => setShowReportModal(false)} className="text-cream-dim hover:text-cream">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleUploadReport} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs text-cream-muted">Week Label</label>
                <input
                  value={reportForm.weekLabel}
                  onChange={(e) => setReportForm({ ...reportForm, weekLabel: e.target.value })}
                  className="nvd-input"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs text-cream-muted">Avg Completion (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={reportForm.completionAvg}
                    onChange={(e) =>
                      setReportForm({ ...reportForm, completionAvg: Number(e.target.value) })
                    }
                    className="nvd-input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-cream-muted">Active Learners</label>
                  <input
                    type="number"
                    min={1}
                    value={reportForm.activeLearners}
                    onChange={(e) =>
                      setReportForm({ ...reportForm, activeLearners: Number(e.target.value) })
                    }
                    className="nvd-input"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs text-cream-muted">Executive Summary</label>
                <textarea
                  value={reportForm.summary}
                  onChange={(e) => setReportForm({ ...reportForm, summary: e.target.value })}
                  rows={3}
                  className="nvd-input resize-none"
                  placeholder="Summarize team completion, milestones, and blockers for Founder review..."
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-cream-muted">Flagged Items / Notes</label>
                <input
                  value={reportForm.flaggedItems}
                  onChange={(e) => setReportForm({ ...reportForm, flaggedItems: e.target.value })}
                  placeholder="Optional"
                  className="nvd-input"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowReportModal(false)} className="nvd-btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="nvd-btn-primary">
                  Publish to Founder
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PortalShell>
  );
}
