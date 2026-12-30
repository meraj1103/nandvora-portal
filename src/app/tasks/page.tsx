"use client";

import React, { useState } from "react";
import { CalendarClock, Clock, Plus, Send, X } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge, TaskStatusBadge } from "@/components/ui/Badges";
import { usePortal } from "@/context/PortalContext";
import { ROLE_PERMISSIONS } from "@/lib/rbac";
import { Task, TaskStatus } from "@/lib/types";
import { formatDate, isTaskOverdue } from "@/lib/utils";

const COLUMNS: TaskStatus[] = ["To Do", "In Progress", "In Review", "Completed"];

export default function TasksPage() {
  const {
    currentUser,
    tasks,
    projects,
    employees,
    updateTaskDeadline,
    updateTaskStatus,
    submitTaskWork,
    createTask,
  } = usePortal();
  const perms = ROLE_PERMISSIONS[currentUser.role];

  const [extendTarget, setExtendTarget] = useState<Task | null>(null);
  const [newDeadline, setNewDeadline] = useState("");
  const [submitTarget, setSubmitTarget] = useState<Task | null>(null);
  const [workNote, setWorkNote] = useState("");
  const [showCreate, setShowCreate] = useState(false);

  const [form, setForm] = useState<{
    projectId: string;
    title: string;
    description: string;
    assigneeId: string;
    priority: Task["priority"];
    deadline: string;
  }>({
    projectId: projects[0]?.id || "proj-portal",
    title: "",
    description: "",
    assigneeId: employees[4]?.id || employees[0]?.id,
    priority: "Medium",
    deadline: "2027-01-15",
  });

  return (
    <PortalShell>
      <PageHeader
        eyebrow="Screens 18–20 · Task Operations"
        title="Task Board"
        description="When a deadline passes, tasks display an Overdue label without changing their underlying status. Extending the deadline removes the label automatically. Task discussions happen in meetings (no comments module or task approval queue)."
        actions={
          perms.canExtendTaskDeadlines && (
            <button onClick={() => setShowCreate(true)} className="nvd-btn-primary">
              <Plus className="h-4 w-4" />
              New Task
            </button>
          )
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {COLUMNS.map((col) => {
          const items = tasks.filter((t) => t.status === col);
          return (
            <div key={col} className="rounded-xl border border-borderbrown bg-espresso-dark/70 p-3.5 space-y-3">
              <div className="flex items-center justify-between px-1">
                <TaskStatusBadge status={col} />
                <span className="text-xs font-mono text-cream-dim">{items.length}</span>
              </div>

              <div className="space-y-3">
                {items.map((t) => {
                  const overdue = isTaskOverdue(t);
                  return (
                    <div key={t.id} className="nvd-card p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <StatusBadge
                          tone={
                            t.priority === "High"
                              ? "danger"
                              : t.priority === "Medium"
                              ? "warning"
                              : "neutral"
                          }
                        >
                          {t.priority}
                        </StatusBadge>
                        {overdue && (
                          <StatusBadge tone="danger">
                            <Clock className="h-3 w-3" /> Overdue
                          </StatusBadge>
                        )}
                      </div>

                      <div>
                        <h3 className="text-sm font-medium text-cream leading-snug">{t.title}</h3>
                        <p className="mt-1 text-[11px] text-cream-dim line-clamp-2">{t.description}</p>
                      </div>

                      <div className="text-[11px] text-cream-muted space-y-0.5 pt-2 border-t border-borderbrown-subtle">
                        <div className="flex justify-between">
                          <span>Assignee</span>
                          <span className="text-cream">{t.assigneeName}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Deadline</span>
                          <span className={overdue ? "text-[#ea9a92] font-medium" : "text-cream"}>
                            {formatDate(t.deadline)}
                          </span>
                        </div>
                      </div>

                      {t.submissionNote && (
                        <div className="rounded bg-espresso-dark p-2 text-[11px] text-cream-dim border border-borderbrown-subtle">
                          Submission: {t.submissionNote}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        {perms.canExtendTaskDeadlines && t.status !== "Completed" && (
                          <button
                            onClick={() => {
                              setExtendTarget(t);
                              setNewDeadline("2027-01-12");
                            }}
                            className="nvd-btn-secondary text-[11px] py-1 px-2"
                          >
                            <CalendarClock className="h-3 w-3" /> Extend
                          </button>
                        )}
                        {t.status !== "Completed" && t.status !== "In Review" && (
                          <button
                            onClick={() => {
                              setSubmitTarget(t);
                              setWorkNote(t.submissionNote || "");
                            }}
                            className="nvd-btn-ghost text-[11px] py-1 px-2"
                          >
                            <Send className="h-3 w-3" /> Submit
                          </button>
                        )}
                        {t.status !== "Completed" && (
                          <button
                            onClick={() => updateTaskStatus(t.id, "Completed", 100)}
                            className="nvd-btn-ghost text-[11px] py-1 px-2 text-[#9bc8a2]"
                          >
                            Mark Done
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
                {items.length === 0 && (
                  <div className="rounded-lg border border-dashed border-borderbrown p-4 text-center text-xs text-cream-dim">
                    No tasks
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Extend Deadline Modal */}
      {extendTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65">
          <div className="nvd-card w-full max-w-sm p-6 space-y-4">
            <h3 className="font-serif text-lg text-cream">Extend Task Deadline</h3>
            <p className="text-xs text-cream-muted">
              {extendTarget.title}. Moving the deadline to a future date removes the Overdue label without changing status ({extendTarget.status}).
            </p>
            <input
              type="date"
              value={newDeadline}
              onChange={(e) => setNewDeadline(e.target.value)}
              className="nvd-input"
              required
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setExtendTarget(null)} className="nvd-btn-secondary">
                Cancel
              </button>
              <button
                onClick={() => {
                  if (!newDeadline) return;
                  updateTaskDeadline(extendTarget.id, newDeadline);
                  setExtendTarget(null);
                }}
                className="nvd-btn-primary"
              >
                Update Deadline
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Submit Work Modal */}
      {submitTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65">
          <div className="nvd-card w-full max-w-md p-6 space-y-4">
            <h3 className="font-serif text-lg text-cream">Submit Task Work</h3>
            <p className="text-xs text-cream-muted">{submitTarget.title}</p>
            <textarea
              value={workNote}
              onChange={(e) => setWorkNote(e.target.value)}
              rows={3}
              placeholder="Summary of completed work, link, or deliverable notes..."
              className="nvd-input resize-none"
              required
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setSubmitTarget(null)} className="nvd-btn-secondary">
                Cancel
              </button>
              <button
                onClick={() => {
                  submitTaskWork(submitTarget.id, workNote);
                  setSubmitTarget(null);
                }}
                className="nvd-btn-primary"
              >
                Submit Work
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Task Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65">
          <div className="nvd-card w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl text-cream">Create Task</h3>
              <button onClick={() => setShowCreate(false)} className="text-cream-dim hover:text-cream">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!form.title.trim()) return;
                createTask(form);
                setForm({ ...form, title: "", description: "" });
                setShowCreate(false);
              }}
              className="space-y-3"
            >
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Task title"
                className="nvd-input"
                required
              />
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={2}
                placeholder="Short instructions"
                className="nvd-input resize-none"
              />
              <select
                value={form.projectId}
                onChange={(e) => setForm({ ...form, projectId: e.target.value })}
                className="nvd-input"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={form.assigneeId}
                  onChange={(e) => setForm({ ...form, assigneeId: e.target.value })}
                  className="nvd-input"
                >
                  {employees.filter((e) => e.status === "Active").map((e) => (
                    <option key={e.id} value={e.id}>{e.name}</option>
                  ))}
                </select>
                <input
                  type="date"
                  value={form.deadline}
                  onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                  className="nvd-input"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowCreate(false)} className="nvd-btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="nvd-btn-primary">Create Task</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PortalShell>
  );
}
