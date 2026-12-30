"use client";

import React, { useState } from "react";
import { Check, Plus, ShieldCheck, X } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { PageHeader } from "@/components/PageHeader";
import { ApprovalStatusBadge, RoleBadge, StatusBadge } from "@/components/ui/Badges";
import { usePortal } from "@/context/PortalContext";
import { ROLE_LABELS, ROLE_PERMISSIONS } from "@/lib/rbac";
import { ApprovalItem, ApprovalStatus, RequestClassification } from "@/lib/types";
import { cn } from "@/lib/utils";

type ApprovalTab = "requests" | "all";

export default function ApprovalCentrePage() {
  const { currentUser, approvals, submitApprovalRequest, decideApproval } = usePortal();
  const perms = ROLE_PERMISSIONS[currentUser.role];

  // PRD v1.2 Section 8.5: EXACTLY two main tabs: Requests & All Approvals
  const [activeTab, setActiveTab] = useState<ApprovalTab>(
    perms.canApproveRequests ? "all" : "requests"
  );
  const [statusFilter, setStatusFilter] = useState<"ALL" | ApprovalStatus>("ALL");
  const [showNewModal, setShowNewModal] = useState(false);
  const [decisionModal, setDecisionModal] = useState<{
    item: ApprovalItem;
    action: "Approved" | "Rejected";
  } | null>(null);
  const [decisionNote, setDecisionNote] = useState("");

  const [form, setForm] = useState<{
    title: string;
    category: ApprovalItem["category"];
    classification: RequestClassification;
    reason: string;
    details: string;
  }>({
    title: "",
    category: "Project Access",
    classification: "Routine",
    reason: "",
    details: "",
  });

  const myRequests = approvals.filter((a) => a.requesterId === currentUser.id);
  const allVisible = approvals.filter((a) =>
    statusFilter === "ALL" ? true : a.status === statusFilter
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.reason.trim()) return;
    submitApprovalRequest(form);
    setForm({
      title: "",
      category: "Project Access",
      classification: "Routine",
      reason: "",
      details: "",
    });
    setShowNewModal(false);
    setActiveTab("requests");
  };

  return (
    <PortalShell>
      <PageHeader
        eyebrow="Screen 33 · Consolidated Governance"
        title="Approval Centre"
        description="Centralized approvals with strictly two tabs (Requests and All Approvals) and three statuses (Pending, Approved, Rejected). Task approvals are excluded by PRD v1.2."
        actions={
          <button onClick={() => setShowNewModal(true)} className="nvd-btn-primary">
            <Plus className="h-4 w-4" />
            New Request
          </button>
        }
      />

      {/* EXACTLY TWO TABS */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-borderbrown">
        <div className="flex items-center gap-1">
          <button
            onClick={() => setActiveTab("requests")}
            className={cn(
              "border-b-2 px-4 py-3 text-sm font-medium transition-colors",
              activeTab === "requests"
                ? "border-caramel text-caramel-light"
                : "border-transparent text-cream-muted hover:text-cream"
            )}
          >
            Requests ({myRequests.length})
          </button>
          <button
            onClick={() => setActiveTab("all")}
            className={cn(
              "border-b-2 px-4 py-3 text-sm font-medium transition-colors",
              activeTab === "all"
                ? "border-caramel text-caramel-light"
                : "border-transparent text-cream-muted hover:text-cream"
            )}
          >
            All Approvals ({approvals.length})
          </button>
        </div>

        {activeTab === "all" && (
          <div className="flex items-center gap-1.5 pb-2">
            {(["ALL", "Pending", "Approved", "Rejected"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={cn(
                  "rounded-full px-3 py-1 text-xs transition-colors border",
                  statusFilter === s
                    ? "border-caramel/60 bg-caramel-muted text-caramel-light font-medium"
                    : "border-borderbrown bg-espresso-dark text-cream-muted hover:text-cream"
                )}
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Tab 1: Requests */}
      {activeTab === "requests" && (
        <div className="space-y-4">
          {myRequests.length === 0 ? (
            <div className="nvd-card p-10 text-center space-y-2">
              <ShieldCheck className="mx-auto h-7 w-7 text-cream-dim" />
              <div className="font-serif text-lg text-cream">No submitted requests yet</div>
              <p className="text-sm text-cream-muted">
                Requests you submit as {ROLE_LABELS[currentUser.role]} will appear here with live Pending, Approved, or Rejected status.
              </p>
            </div>
          ) : (
            myRequests.map((item) => (
              <div key={item.id} className="nvd-card p-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="font-mono text-xs text-caramel-light">{item.requestCode}</span>
                      <StatusBadge tone="neutral">{item.category}</StatusBadge>
                      <StatusBadge tone={item.classification === "Major" ? "warning" : "info"}>
                        {item.classification}
                      </StatusBadge>
                    </div>
                    <h3 className="font-serif text-lg text-cream">{item.title}</h3>
                  </div>
                  <ApprovalStatusBadge status={item.status} />
                </div>
                <p className="text-sm text-cream-muted">{item.reason}</p>
                <div className="text-xs text-cream-dim flex flex-wrap gap-x-5 gap-y-1 pt-2 border-t border-borderbrown-subtle">
                  <span>Assigned Approver: <strong className="text-cream">{item.assignedApproverName}</strong> ({ROLE_LABELS[item.assignedApproverRole]})</span>
                  <span>Submitted: {item.createdAt}</span>
                  {item.decidedAt && <span>Decided: {item.decidedAt} by {item.actedByName}</span>}
                </div>
                {item.decisionNote && (
                  <div className="rounded-lg bg-espresso-dark border border-borderbrown-subtle p-3 text-xs text-cream-muted">
                    Decision note: {item.decisionNote}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 2: All Approvals */}
      {activeTab === "all" && (
        <div className="space-y-4">
          {!perms.canApproveRequests && (
            <div className="rounded-xl border border-status-warning/40 bg-status-warning/10 p-4 text-xs text-[#ebd08c]">
              You are viewing as <strong>{ROLE_LABELS[currentUser.role]}</strong>. You can review the transparent policy flow, but approval actions require Team Leader, Management, or Founder authority.
            </div>
          )}
          {allVisible.map((item) => {
            const isSelf = item.requesterId === currentUser.id;
            const canAct = perms.canApproveRequests && item.status === "Pending" && !isSelf;
            return (
              <div key={item.id} className="nvd-card p-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="font-mono text-xs text-caramel-light">{item.requestCode}</span>
                      <StatusBadge tone="neutral">{item.category}</StatusBadge>
                      <StatusBadge tone={item.classification === "Major" ? "warning" : "info"}>
                        {item.classification}
                      </StatusBadge>
                    </div>
                    <h3 className="font-serif text-lg text-cream">{item.title}</h3>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-cream-dim">
                      <span>Requested by <strong className="text-cream">{item.requesterName}</strong></span>
                      <RoleBadge role={item.requesterRole} />
                      <span>· {item.createdAt}</span>
                    </div>
                  </div>
                  <ApprovalStatusBadge status={item.status} />
                </div>

                <div className="rounded-lg bg-espresso-dark border border-borderbrown-subtle p-3.5 text-xs space-y-1">
                  <div className="text-cream-muted"><strong className="text-cream">Reason:</strong> {item.reason}</div>
                  <div className="text-cream-dim"><strong className="text-cream-muted">Details:</strong> {item.details}</div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-borderbrown-subtle">
                  <div className="text-xs text-cream-dim">
                    {item.status === "Pending" ? (
                      <>Awaiting decision from <strong className="text-cream">{item.assignedApproverName}</strong> ({ROLE_LABELS[item.assignedApproverRole]})</>
                    ) : (
                      <>Decided by <strong className="text-cream">{item.actedByName}</strong> ({item.actedAuthority}) · {item.decidedAt}</>
                    )}
                  </div>

                  {canAct && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setDecisionModal({ item, action: "Rejected" });
                          setDecisionNote("");
                        }}
                        className="nvd-btn-secondary text-xs py-1.5 px-3 hover:border-status-danger/60 hover:text-[#ea9a92]"
                      >
                        <X className="h-3.5 w-3.5" /> Reject
                      </button>
                      <button
                        onClick={() => {
                          setDecisionModal({ item, action: "Approved" });
                          setDecisionNote("");
                        }}
                        className="nvd-btn-primary text-xs py-1.5 px-3"
                      >
                        <Check className="h-3.5 w-3.5" /> Approve
                      </button>
                    </div>
                  )}
                  {isSelf && item.status === "Pending" && perms.canApproveRequests && (
                    <span className="text-[11px] text-[#ebd08c]">
                      Self-approval blocked by security policy
                    </span>
                  )}
                </div>

                {item.decisionNote && (
                  <div className="text-xs text-cream-muted italic">
                    “{item.decisionNote}”
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* New Request Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65">
          <div className="nvd-card w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl text-cream">Submit Approval Request</h3>
              <button onClick={() => setShowNewModal(false)} className="text-cream-dim hover:text-cream">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs text-cream-muted">Request Title</label>
                <input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Access to Production Analytics Repo"
                  className="nvd-input"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs text-cream-muted">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value as ApprovalItem["category"] })
                    }
                    className="nvd-input"
                  >
                    <option value="Project Access">Project Access</option>
                    <option value="Employee Account">Employee Account</option>
                    <option value="Role / Permission Change">Role / Permission Change</option>
                    <option value="Finance Request">Finance Request</option>
                    <option value="Policy Change">Policy Change</option>
                    <option value="Offboarding">Offboarding</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-cream-muted">Classification</label>
                  <select
                    value={form.classification}
                    onChange={(e) =>
                      setForm({ ...form, classification: e.target.value as RequestClassification })
                    }
                    className="nvd-input"
                  >
                    <option value="Routine">Routine</option>
                    <option value="Major">Major</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs text-cream-muted">Reason</label>
                <textarea
                  value={form.reason}
                  onChange={(e) => setForm({ ...form, reason: e.target.value })}
                  rows={2}
                  className="nvd-input resize-none"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-cream-muted">Additional Details</label>
                <input
                  value={form.details}
                  onChange={(e) => setForm({ ...form, details: e.target.value })}
                  className="nvd-input"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowNewModal(false)} className="nvd-btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="nvd-btn-primary">Submit Request</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Decision Confirm Modal */}
      {decisionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65">
          <div className="nvd-card w-full max-w-md p-6 space-y-4">
            <h3 className="font-serif text-xl text-cream">
              Confirm {decisionModal.action === "Approved" ? "Approval" : "Rejection"}
            </h3>
            <p className="text-xs text-cream-muted">{decisionModal.item.title}</p>
            <textarea
              value={decisionNote}
              onChange={(e) => setDecisionNote(e.target.value)}
              rows={3}
              placeholder="Add optional decision note for audit trail..."
              className="nvd-input resize-none"
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setDecisionModal(null)} className="nvd-btn-secondary">
                Cancel
              </button>
              <button
                onClick={() => {
                  decideApproval(decisionModal.item.id, decisionModal.action, decisionNote);
                  setDecisionModal(null);
                }}
                className={
                  decisionModal.action === "Approved"
                    ? "nvd-btn-primary"
                    : "inline-flex items-center justify-center rounded-lg border border-status-danger/50 bg-status-danger/20 px-4 py-2 text-sm font-medium text-[#f2b4ae]"
                }
              >
                Confirm {decisionModal.action}
              </button>
            </div>
          </div>
        </div>
      )}
    </PortalShell>
  );
}
