"use client";

import React, { use, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  ClipboardList,
  ExternalLink,
  FileText,
  HelpCircle,
  Layers,
  PlayCircle,
  Plus,
  Presentation,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { AssignmentStatusBadge, StatusBadge } from "@/components/ui/Badges";
import { usePortal } from "@/context/PortalContext";
import { ROLE_PERMISSIONS } from "@/lib/rbac";
import { CourseAssignment, ResourceType } from "@/lib/types";
import { cn, formatDate, safeExternalUrl } from "@/lib/utils";

type CourseTab = "details" | "content" | "assignments";

function ResourceIcon({ type }: { type: ResourceType }) {
  const cls = "h-4 w-4 text-caramel-light shrink-0";
  if (type === "video") return <PlayCircle className={cls} />;
  if (type === "slides") return <Presentation className={cls} />;
  if (type === "link") return <ExternalLink className={cls} />;
  if (type === "quiz") return <HelpCircle className={cls} />;
  return <FileText className={cls} />;
}

export default function CourseDetailPage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = use(params);
  const {
    courses,
    currentUser,
    toggleResourceCompletion,
    addCourseModule,
    deleteCourseModule,
    moveCourseModule,
    addCourseResource,
    deleteCourseResource,
    addCourseAssignment,
    submitAssignment,
    evaluateAssignment,
  } = usePortal();

  const perms = ROLE_PERMISSIONS[currentUser.role];
  const course = courses.find((c) => c.id === courseId) || courses[0];

  const [activeTab, setActiveTab] = useState<CourseTab>("content");
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    course.modules.forEach((m, idx) => {
      initial[m.id] = idx < 2; // Open first 2 modules like Moodle
    });
    return initial;
  });
  const [indexOpen, setIndexOpen] = useState(true);
  const [selectedAssignment, setSelectedAssignment] = useState<CourseAssignment | null>(null);
  const [submissionNote, setSubmissionNote] = useState("");
  const [submissionFile, setSubmissionFile] = useState("my-submission.pdf");
  const [gradeMarks, setGradeMarks] = useState<number>(20);
  const [gradeFeedback, setGradeFeedback] = useState("");

  // Add module / resource state for authorized users
  const [showAddModule, setShowAddModule] = useState(false);
  const [newModTitle, setNewModTitle] = useState("");
  const [newModSummary, setNewModSummary] = useState("");
  const [addResourceModId, setAddResourceModId] = useState<string | null>(null);
  const [resForm, setResForm] = useState<{
    title: string;
    type: ResourceType;
    durationOrSize: string;
    summary: string;
    url: string;
  }>({
    title: "",
    type: "pdf",
    durationOrSize: "1.2 MB PDF",
    summary: "",
    url: "",
  });
  const [showAddAssignment, setShowAddAssignment] = useState(false);
  const [asgForm, setAsgForm] = useState({
    title: "",
    moduleRef: "Module 1",
    description: "",
    instructionsText: "",
    dueDate: "2027-01-22",
    maxMarks: 25,
  });

  const totalResources = course.modules.reduce((acc, m) => acc + m.resources.length, 0);
  const completedResources = course.modules.reduce(
    (acc, m) => acc + m.resources.filter((r) => r.completed).length,
    0
  );

  const toggleModule = (modId: string) => {
    setExpandedModules((prev) => ({ ...prev, [modId]: !prev[modId] }));
  };

  const expandAll = (val: boolean) => {
    const next: Record<string, boolean> = {};
    course.modules.forEach((m) => {
      next[m.id] = val;
    });
    setExpandedModules(next);
  };

  const handleAddModule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newModTitle.trim()) return;
    addCourseModule(course.id, newModTitle, newModSummary);
    setNewModTitle("");
    setNewModSummary("");
    setShowAddModule(false);
  };

  const handleAddResource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addResourceModId || !resForm.title.trim()) return;
    addCourseResource(
      course.id,
      addResourceModId,
      resForm.title,
      resForm.type,
      resForm.durationOrSize,
      resForm.summary,
      resForm.url
    );
    setResForm({ title: "", type: "pdf", durationOrSize: "1.2 MB PDF", summary: "", url: "" });
    setAddResourceModId(null);
  };

  return (
    <PortalShell>
      {/* Breadcrumb back */}
      <div className="mb-4 flex items-center justify-between gap-3">
        <Link
          href="/learning"
          className="inline-flex items-center gap-1.5 text-xs text-cream-muted hover:text-caramel-light transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Learning Centre
        </Link>
        <div className="text-[11px] font-mono text-cream-dim">
          Screens 23–26 · {course.code}
        </div>
      </div>

      {/* Moodle-Style Structured Course Banner */}
      <div className="nvd-card overflow-hidden mb-6">
        <div className="bg-espresso-dark px-6 py-6 sm:px-8 border-b border-borderbrown relative overflow-hidden">
          <div
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                "linear-gradient(120deg, rgba(198,139,89,0.28) 0%, transparent 50%)",
            }}
          />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="space-y-2 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md border border-caramel/40 bg-caramel-muted px-2 py-0.5 font-mono text-xs text-caramel-light">
                  {course.code}
                </span>
                <StatusBadge tone="neutral">{course.category}</StatusBadge>
                <StatusBadge tone="success">{course.status}</StatusBadge>
              </div>
              <h1 className="font-serif text-2xl sm:text-3xl font-medium text-cream leading-tight">
                {course.title}
              </h1>
              <p className="text-sm text-cream-muted leading-relaxed">
                Instructor: <strong className="text-cream">{course.instructor}</strong> ({course.instructorRole}) · {course.duration} · {formatDate(course.startDate)} – {formatDate(course.endDate)}
              </p>
            </div>

            {currentUser.role !== "founder" && (
              <div className="w-full lg:w-auto lg:min-w-[220px] rounded-xl border border-borderbrown bg-mocha/70 p-4">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-cream-muted">Overall Progress</span>
                  <span className="font-semibold text-caramel-light">{course.completionRate}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-espresso-dark overflow-hidden mb-1.5">
                  <div
                    className="h-full rounded-full bg-caramel transition-all"
                    style={{ width: `${course.completionRate}%` }}
                  />
                </div>
                <div className="text-[11px] text-cream-dim">
                  {completedResources} of {totalResources} learning items completed
                </div>
              </div>
            )}
          </div>
        </div>

        {/* EXACTLY 3 MAIN TABS per PRD v1.2 Section 10.1 */}
        <div className="flex flex-wrap items-center gap-1 px-3 sm:px-6 bg-mocha">
          {[
            { id: "details" as CourseTab, label: "Course Details", icon: BookOpen },
            { id: "content" as CourseTab, label: "Course Content", icon: Layers },
            {
              id: "assignments" as CourseTab,
              label: `Assignments (${course.assignments.length})`,
              icon: ClipboardList,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex items-center gap-1.5 sm:gap-2 border-b-2 px-3 sm:px-4 py-3 sm:py-3.5 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors",
                  active
                    ? "border-caramel text-caramel-light"
                    : "border-transparent text-cream-muted hover:text-cream"
                )}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main LMS Workspace: Collapsible Course Index + Active Tab */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Moodle-Style Course Index Sidebar */}
        {indexOpen && (
          <aside className="lg:col-span-3 nvd-card p-4 lg:sticky lg:top-20">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-borderbrown">
              <span className="text-xs font-semibold uppercase tracking-wider text-cream-muted">
                Course Index
              </span>
              <button
                onClick={() => setIndexOpen(false)}
                className="text-[11px] text-cream-dim hover:text-cream"
              >
                Hide
              </button>
            </div>
            <div className="space-y-3">
              {course.modules.map((mod) => (
                <div key={mod.id}>
                  <button
                    onClick={() => {
                      setActiveTab("content");
                      setExpandedModules((prev) => ({ ...prev, [mod.id]: true }));
                    }}
                    className="w-full text-left text-xs font-semibold text-cream hover:text-caramel-light transition-colors mb-1.5"
                  >
                    {mod.title}
                  </button>
                  <div className="space-y-1 pl-2 border-l border-borderbrown-subtle">
                    {mod.resources.map((res) => (
                      <div
                        key={res.id}
                        className="flex items-center gap-2 py-1 text-[11.5px] text-cream-muted"
                      >
                        {res.completed ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#9bc8a2] shrink-0" />
                        ) : (
                          <Circle className="h-3.5 w-3.5 text-cream-dim shrink-0" />
                        )}
                        <span className="truncate">{res.title}</span>
                      </div>
                    ))}
                    {mod.resources.length === 0 && (
                      <div className="text-[11px] text-cream-dim italic py-1">No items yet</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </aside>
        )}

        {/* Right Primary Tab Content */}
        <div className={cn(indexOpen ? "lg:col-span-9" : "lg:col-span-12", "space-y-5")}>
          {!indexOpen && (
            <button
              onClick={() => setIndexOpen(true)}
              className="nvd-btn-secondary text-xs py-1.5 px-3"
            >
              Show Course Index
            </button>
          )}

          {/* TAB 1: COURSE DETAILS */}
          {activeTab === "details" && (
            <div className="nvd-card p-6 sm:p-7 space-y-6">
              <div>
                <h2 className="font-serif text-xl text-cream mb-2">About This Course</h2>
                <p className="text-sm text-cream-muted leading-relaxed">{course.description}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="rounded-xl border border-borderbrown-subtle bg-espresso-dark p-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-caramel-light mb-3">
                    Learning Objectives
                  </h3>
                  <ul className="space-y-2 text-sm text-cream-muted list-disc pl-4">
                    {course.objectives.map((o) => (
                      <li key={o}>{o}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl border border-borderbrown-subtle bg-espresso-dark p-4 space-y-4">
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-caramel-light mb-2">
                      Prerequisites
                    </h3>
                    <ul className="space-y-1.5 text-sm text-cream-muted list-disc pl-4">
                      {course.prerequisites.map((p) => (
                        <li key={p}>{p}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="pt-3 border-t border-borderbrown-subtle">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-caramel-light mb-2">
                      Expected Outcomes
                    </h3>
                    <ul className="space-y-1.5 text-sm text-cream-muted list-disc pl-4">
                      {course.outcomes.map((o) => (
                        <li key={o}>{o}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: COURSE CONTENT (Moodle Accordion Modules) */}
          {activeTab === "content" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs text-cream-muted">
                  Click any item checkbox to mark completion progress.
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => expandAll(true)} className="nvd-btn-ghost text-xs">
                    Expand all
                  </button>
                  <button onClick={() => expandAll(false)} className="nvd-btn-ghost text-xs">
                    Collapse all
                  </button>
                  {perms.canManageCourses && (
                    <button
                      onClick={() => setShowAddModule(true)}
                      className="nvd-btn-primary text-xs py-1.5 px-3"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Module
                    </button>
                  )}
                </div>
              </div>

              {course.modules.map((mod) => {
                const isOpen = !!expandedModules[mod.id];
                const done = mod.resources.filter((r) => r.completed).length;
                return (
                  <div key={mod.id} className="nvd-card overflow-hidden">
                    <button
                      onClick={() => toggleModule(mod.id)}
                      className="w-full flex items-center justify-between gap-3 px-5 py-4 bg-mocha hover:bg-mocha-light/60 transition-colors text-left"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {isOpen ? (
                          <ChevronDown className="h-4 w-4 text-caramel-light shrink-0" />
                        ) : (
                          <ChevronRight className="h-4 w-4 text-cream-dim shrink-0" />
                        )}
                        <div className="min-w-0">
                          <h3 className="font-serif text-[17px] text-cream truncate">
                            {mod.title}
                          </h3>
                          <p className="text-xs text-cream-dim truncate mt-0.5">{mod.summary}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <StatusBadge tone={done === mod.resources.length && mod.resources.length > 0 ? "success" : "neutral"}>
                          {done}/{mod.resources.length} done
                        </StatusBadge>
                        {perms.canManageCourses && (
                          <div
                            className="flex items-center gap-0.5"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              onClick={() => moveCourseModule(course.id, mod.id, "up")}
                              className="p-1 rounded hover:bg-espresso-dark text-cream-dim hover:text-cream"
                              title="Move module up"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveCourseModule(course.id, mod.id, "down")}
                              className="p-1 rounded hover:bg-espresso-dark text-cream-dim hover:text-cream"
                              title="Move module down"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteCourseModule(course.id, mod.id)}
                              className="p-1 rounded hover:bg-espresso-dark text-cream-dim hover:text-[#ea9a92]"
                              title="Remove module"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </button>

                    {isOpen && (
                      <div className="divide-y divide-borderbrown-subtle bg-espresso-dark/70">
                        {mod.unlockNote && (
                          <div className="px-5 py-2.5 text-xs text-caramel-light bg-caramel-muted/50 border-b border-borderbrown-subtle">
                            Note: {mod.unlockNote}
                          </div>
                        )}
                        {mod.resources.map((res) => (
                          <div
                            key={res.id}
                            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3.5 hover:bg-mocha/40 transition-colors"
                          >
                            <div className="flex items-start gap-3 min-w-0">
                              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-borderbrown bg-mocha">
                                <ResourceIcon type={res.type} />
                              </div>
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-sm font-medium text-cream">{res.title}</span>
                                  <span className="rounded bg-mocha px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-cream-dim">
                                    {res.type}
                                  </span>
                                </div>
                                <p className="text-xs text-cream-dim mt-0.5">{res.summary}</p>
                                {safeExternalUrl(res.url) && (
                                  <a
                                    href={safeExternalUrl(res.url)!}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="mt-1 inline-flex items-center gap-1 text-[11px] text-caramel-light hover:underline"
                                  >
                                    <ExternalLink className="h-3 w-3" /> Open Resource Link
                                  </a>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0 pl-11 sm:pl-0">
                              <span className="text-xs text-cream-dim whitespace-nowrap">
                                {res.durationOrSize}
                              </span>
                              <button
                                onClick={() =>
                                  toggleResourceCompletion(course.id, mod.id, res.id)
                                }
                                className={cn(
                                  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors",
                                  res.completed
                                    ? "border-status-success/50 bg-status-success/15 text-[#9bc8a2]"
                                    : "border-borderbrown bg-mocha text-cream-muted hover:border-caramel"
                                )}
                              >
                                {res.completed ? (
                                  <>
                                    <CheckCircle2 className="h-3.5 w-3.5" /> Done
                                  </>
                                ) : (
                                  <>
                                    <Circle className="h-3.5 w-3.5" /> Mark done
                                  </>
                                )}
                              </button>
                              {perms.canManageCourses && (
                                <button
                                  type="button"
                                  onClick={() => deleteCourseResource(course.id, mod.id, res.id)}
                                  className="p-1.5 rounded-md text-cream-dim hover:text-[#ea9a92] hover:bg-mocha"
                                  title="Delete resource"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                        {mod.resources.length === 0 && (
                          <div className="px-5 py-6 text-xs text-cream-dim text-center">
                            No resources uploaded to this module yet.
                          </div>
                        )}
                        {perms.canManageCourses && (
                          <div className="px-5 py-2.5 bg-espresso-dark">
                            <button
                              onClick={() => setAddResourceModId(mod.id)}
                              className="inline-flex items-center gap-1.5 text-xs font-medium text-caramel-light hover:underline"
                            >
                              <Plus className="h-3.5 w-3.5" /> Add Resource to Module
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 3: ASSIGNMENTS */}
          {activeTab === "assignments" && (
            <div className="space-y-4">
              {perms.canManageCourses && (
                <div className="flex justify-end">
                  <button
                    onClick={() => setShowAddAssignment(true)}
                    className="nvd-btn-primary text-xs py-1.5 px-3"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Assignment
                  </button>
                </div>
              )}
              {course.assignments.map((asg) => (
                <div key={asg.id} className="nvd-card p-5 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        <span className="font-mono text-[11px] text-caramel-light">
                          {asg.moduleRef}
                        </span>
                        <AssignmentStatusBadge status={asg.status} />
                      </div>
                      <h3 className="font-serif text-xl text-cream">{asg.title}</h3>
                      <p className="mt-1 text-sm text-cream-muted">{asg.description}</p>
                    </div>
                    <div className="text-right text-xs">
                      <div className="text-cream-dim">Due Date</div>
                      <div className="font-medium text-cream">{formatDate(asg.dueDate)}</div>
                      <div className="mt-1 text-caramel-light font-medium">
                        {typeof asg.awardedMarks === "number"
                          ? `${asg.awardedMarks} / ${asg.maxMarks} marks`
                          : `Max ${asg.maxMarks} marks`}
                      </div>
                    </div>
                  </div>

                  {asg.feedback && (
                    <div className="rounded-lg border border-status-success/35 bg-status-success/10 p-3.5 text-xs text-[#b5dbb9]">
                      <strong className="block mb-0.5 text-cream">Reviewer Feedback:</strong>
                      {asg.feedback}
                    </div>
                  )}

                  {asg.submissionFile && (
                    <div className="text-xs text-cream-dim">
                      Latest submission: <span className="font-mono text-cream-muted">{asg.submissionFile}</span> ({asg.submittedAt})
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-borderbrown-subtle">
                    <button
                      onClick={() => {
                        setSelectedAssignment(asg);
                        setSubmissionNote(asg.submissionNote || "");
                        setGradeMarks(asg.awardedMarks ?? Math.round(asg.maxMarks * 0.85));
                        setGradeFeedback(asg.feedback || "");
                      }}
                      className="nvd-btn-primary text-xs py-1.5 px-3"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      {perms.canViewDetailedLearningProgress
                        ? "Open Submission & Evaluate"
                        : "View Instructions & Submit"}
                    </button>
                  </div>
                </div>
              ))}
              {course.assignments.length === 0 && (
                <div className="nvd-card p-8 text-center text-sm text-cream-muted">
                  No assignments published for this course yet.
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Assignment Submission / Evaluation Modal */}
      {selectedAssignment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-[2px]">
          <div className="nvd-card w-full max-w-xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-[11px] font-mono text-caramel-light">
                  Screen 26 · {selectedAssignment.moduleRef}
                </div>
                <h3 className="font-serif text-xl text-cream mt-0.5">
                  {selectedAssignment.title}
                </h3>
              </div>
              <button onClick={() => setSelectedAssignment(null)} className="text-cream-dim hover:text-cream">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-lg border border-borderbrown bg-espresso-dark p-4 text-xs space-y-1.5">
              <div className="font-semibold uppercase tracking-wider text-cream-dim mb-1">
                Instructions
              </div>
              {selectedAssignment.instructions.map((ins) => (
                <p key={ins} className="text-cream-muted">• {ins}</p>
              ))}
            </div>

            {/* Submit Work */}
            <div className="space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-caramel-light">
                Submit Assignment Work
              </div>
              <input
                value={submissionFile}
                onChange={(e) => setSubmissionFile(e.target.value)}
                placeholder="Attachment filename (e.g. report-v1.pdf)"
                className="nvd-input font-mono text-xs"
              />
              <textarea
                value={submissionNote}
                onChange={(e) => setSubmissionNote(e.target.value)}
                rows={3}
                placeholder="Notes or summary for reviewer..."
                className="nvd-input resize-none"
              />
              <button
                onClick={() => {
                  submitAssignment(course.id, selectedAssignment.id, submissionNote, submissionFile);
                  setSelectedAssignment(null);
                }}
                className="nvd-btn-primary w-full"
              >
                Submit Assignment
              </button>
            </div>

            {/* Reviewer Evaluation Section */}
            {perms.canViewDetailedLearningProgress && (
              <div className="pt-4 border-t border-borderbrown space-y-3">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#9bc8a2]">
                  Reviewer Grading Panel (TL / Management)
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs text-cream-muted">
                      Marks (Max {selectedAssignment.maxMarks})
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={selectedAssignment.maxMarks}
                      value={gradeMarks}
                      onChange={(e) => setGradeMarks(Number(e.target.value))}
                      className="nvd-input"
                    />
                  </div>
                  <div className="flex items-end">
                    <button
                      onClick={() => {
                        evaluateAssignment(
                          course.id,
                          selectedAssignment.id,
                          gradeMarks,
                          gradeFeedback || "Reviewed and graded.",
                          "Evaluated"
                        );
                        setSelectedAssignment(null);
                      }}
                      className="nvd-btn-secondary w-full"
                    >
                      Publish Grade
                    </button>
                  </div>
                </div>
                <textarea
                  value={gradeFeedback}
                  onChange={(e) => setGradeFeedback(e.target.value)}
                  rows={2}
                  placeholder="Constructive evaluation feedback..."
                  className="nvd-input resize-none"
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Add Module Modal */}
      {showAddModule && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65">
          <div className="nvd-card w-full max-w-md p-6 space-y-4">
            <h3 className="font-serif text-xl text-cream">Add Course Module</h3>
            <form onSubmit={handleAddModule} className="space-y-3">
              <input
                value={newModTitle}
                onChange={(e) => setNewModTitle(e.target.value)}
                placeholder="Module 4 — Advanced Workflows"
                className="nvd-input"
                required
              />
              <textarea
                value={newModSummary}
                onChange={(e) => setNewModSummary(e.target.value)}
                rows={2}
                placeholder="Short summary of what learners will cover..."
                className="nvd-input resize-none"
                required
              />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAddModule(false)} className="nvd-btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="nvd-btn-primary">Add Module</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Resource Modal */}
      {addResourceModId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65">
          <div className="nvd-card w-full max-w-md p-6 space-y-4">
            <h3 className="font-serif text-xl text-cream">Add Resource</h3>
            <form onSubmit={handleAddResource} className="space-y-3">
              <input
                value={resForm.title}
                onChange={(e) => setResForm({ ...resForm, title: e.target.value })}
                placeholder="Resource title"
                className="nvd-input"
                required
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={resForm.type}
                  onChange={(e) =>
                    setResForm({ ...resForm, type: e.target.value as ResourceType })
                  }
                  className="nvd-input"
                >
                  <option value="pdf">PDF</option>
                  <option value="video">Video</option>
                  <option value="slides">Slides</option>
                  <option value="document">Document</option>
                  <option value="link">Link</option>
                  <option value="quiz">Quiz</option>
                </select>
                <input
                  value={resForm.durationOrSize}
                  onChange={(e) => setResForm({ ...resForm, durationOrSize: e.target.value })}
                  placeholder="1.5 MB PDF / 12 min"
                  className="nvd-input"
                />
              </div>
              <textarea
                value={resForm.summary}
                onChange={(e) => setResForm({ ...resForm, summary: e.target.value })}
                rows={2}
                placeholder="Brief resource description..."
                className="nvd-input resize-none"
                required
              />
              <input
                value={resForm.url}
                onChange={(e) => setResForm({ ...resForm, url: e.target.value })}
                placeholder="Optional link (e.g. Google Drive or unlisted video URL)"
                className="nvd-input text-xs"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setAddResourceModId(null)} className="nvd-btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="nvd-btn-primary">Add Resource</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Assignment Modal */}
      {showAddAssignment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65">
          <div className="nvd-card w-full max-w-md p-6 space-y-4">
            <h3 className="font-serif text-xl text-cream">Create Course Assignment</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!asgForm.title.trim()) return;
                addCourseAssignment(course.id, {
                  title: asgForm.title,
                  moduleRef: asgForm.moduleRef,
                  description: asgForm.description,
                  instructions: asgForm.instructionsText
                    .split("\n")
                    .map((s) => s.trim())
                    .filter(Boolean),
                  dueDate: asgForm.dueDate,
                  maxMarks: asgForm.maxMarks,
                });
                setAsgForm({
                  title: "",
                  moduleRef: "Module 1",
                  description: "",
                  instructionsText: "",
                  dueDate: "2027-01-22",
                  maxMarks: 25,
                });
                setShowAddAssignment(false);
              }}
              className="space-y-3"
            >
              <input
                value={asgForm.title}
                onChange={(e) => setAsgForm({ ...asgForm, title: e.target.value })}
                placeholder="Assignment title"
                className="nvd-input"
                required
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  value={asgForm.moduleRef}
                  onChange={(e) => setAsgForm({ ...asgForm, moduleRef: e.target.value })}
                  placeholder="Module 1"
                  className="nvd-input text-xs"
                />
                <input
                  type="date"
                  value={asgForm.dueDate}
                  onChange={(e) => setAsgForm({ ...asgForm, dueDate: e.target.value })}
                  className="nvd-input text-xs"
                />
                <input
                  type="number"
                  min={1}
                  value={asgForm.maxMarks}
                  onChange={(e) => setAsgForm({ ...asgForm, maxMarks: Number(e.target.value) })}
                  className="nvd-input text-xs"
                />
              </div>
              <textarea
                value={asgForm.description}
                onChange={(e) => setAsgForm({ ...asgForm, description: e.target.value })}
                rows={2}
                placeholder="Short assignment brief"
                className="nvd-input resize-none"
                required
              />
              <textarea
                value={asgForm.instructionsText}
                onChange={(e) => setAsgForm({ ...asgForm, instructionsText: e.target.value })}
                rows={3}
                placeholder="Instructions (one bullet per line)"
                className="nvd-input resize-none text-xs"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddAssignment(false)}
                  className="nvd-btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="nvd-btn-primary">Publish Assignment</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PortalShell>
  );
}
