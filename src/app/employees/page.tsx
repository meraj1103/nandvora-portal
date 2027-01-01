"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Eye, KeyRound, LogOut, Plus, ShieldAlert, UserMinus, X } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { PageHeader } from "@/components/PageHeader";
import { RoleBadge, StatusBadge } from "@/components/ui/Badges";
import { usePortal } from "@/context/PortalContext";
import { ROLE_PERMISSIONS } from "@/lib/rbac";
import { Employee, RoleKey } from "@/lib/types";
import { generateEmployeeId } from "@/lib/utils";

export default function EmployeeManagementPage() {
  const {
    currentUser,
    employees,
    teams,
    tasks,
    createEmployeeDirect,
    requestEmployeeAccount,
    updateEmployeeRoleOrTeam,
    revokeEmployeeSession,
    recommendOffboarding,
    offboardEmployeeDirect,
  } = usePortal();
  const perms = ROLE_PERMISSIONS[currentUser.role];

  const [showCreate, setShowCreate] = useState(false);
  const [createdBanner, setCreatedBanner] = useState<{ employee: Employee; inviteLink: string } | null>(null);
  const [noticeBanner, setNoticeBanner] = useState<string | null>(null);
  const [detailEmp, setDetailEmp] = useState<Employee | null>(null);
  const [editRole, setEditRole] = useState<RoleKey>("team_member");
  const [editDesignation, setEditDesignation] = useState("");
  const [editTeamId, setEditTeamId] = useState("team-eng");
  const [offboardTarget, setOffboardTarget] = useState<Employee | null>(null);
  const [offboardReason, setOffboardReason] = useState("");

  const [form, setForm] = useState<{
    name: string;
    email: string;
    role: RoleKey;
    designation: string;
    teamId: string;
    joinedDate: string;
    reason: string;
  }>({
    name: "",
    email: "",
    role: "team_member",
    designation: "",
    teamId: teams[1]?.id || "team-eng",
    joinedDate: "2027-01-04",
    reason: "",
  });

  const previewId = form.name.trim()
    ? generateEmployeeId(
        form.name,
        form.joinedDate,
        employees.map((e) => e.employeeId)
      )
    : "NVD-JAN-2027-NAME";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return;
    if (perms.canCreateEmployeeDirectly) {
      const result = createEmployeeDirect(form);
      setCreatedBanner(result);
    } else if (perms.canRequestEmployeeAccount) {
      requestEmployeeAccount({
        name: form.name,
        email: form.email,
        role: form.role,
        designation: form.designation,
        teamId: form.teamId,
        reason: form.reason || "Requested by Team Leader for project capacity.",
      });
    }
    setForm({
      name: "",
      email: "",
      role: "team_member",
      designation: "",
      teamId: teams[1]?.id || "team-eng",
      joinedDate: "2027-01-04",
      reason: "",
    });
    setShowCreate(false);
  };

  return (
    <PortalShell>
      <PageHeader
        eyebrow="Screen 15 · Accounts, IDs & Offboarding"
        title="Employee Management"
        description="Permanent Employee IDs follow NVD-MONTH-YEAR-NAME (with -01 suffix on duplicates). Management can create accounts directly with automatic Founder notification; Team Leaders submit requests."
        actions={
          (perms.canCreateEmployeeDirectly || perms.canRequestEmployeeAccount) && (
            <button onClick={() => setShowCreate(true)} className="nvd-btn-primary">
              <Plus className="h-4 w-4" />
              {perms.canCreateEmployeeDirectly ? "Create Employee Account" : "Request Account Creation"}
            </button>
          )
        }
      />

      {createdBanner && (
        <div className="mb-6 rounded-xl border border-status-success/40 bg-status-success/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-[#b5dbb9] space-y-1">
            <div className="font-semibold text-cream flex items-center gap-1.5">
              <KeyRound className="h-4 w-4 text-[#9bc8a2]" />
              Account Created & Founder Notified: {createdBanner.employee.name} ({createdBanner.employee.employeeId})
            </div>
            <div>
              Single-use invitation link generated:{" "}
              <code className="rounded bg-espresso-dark px-1.5 py-0.5 text-caramel-light">
                {createdBanner.inviteLink}
              </code>
            </div>
          </div>
          <button onClick={() => setCreatedBanner(null)} className="text-cream-dim hover:text-cream">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {noticeBanner && (
        <div className="mb-6 rounded-xl border border-caramel/40 bg-caramel-muted p-4 flex items-center justify-between gap-3 text-xs text-caramel-light">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{noticeBanner}</span>
          </div>
          <button onClick={() => setNoticeBanner(null)} className="text-cream-dim hover:text-cream">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="nvd-card overflow-hidden">
        {/* Mobile Card View (no sideways scroll) */}
        <div className="md:hidden divide-y divide-borderbrown-subtle">
          {employees.map((emp) => (
            <div key={emp.id} className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <Link
                    href={`/team/${emp.id}`}
                    className="font-medium text-cream hover:text-caramel-light transition-colors"
                  >
                    {emp.name}
                  </Link>
                  <div className="font-mono text-[11px] text-caramel-light truncate">{emp.employeeId}</div>
                  <div className="text-xs text-cream-dim truncate">{emp.email}</div>
                </div>
                <StatusBadge
                  tone={
                    emp.status === "Active"
                      ? "success"
                      : emp.status === "Invited"
                      ? "warning"
                      : "danger"
                  }
                >
                  {emp.status}
                </StatusBadge>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-cream-muted">
                <RoleBadge role={emp.role} />
                <span>{emp.designation}</span>
                <span className="text-cream-dim">· {emp.teamName}</span>
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-borderbrown-subtle">
                <button
                  onClick={() => {
                    setDetailEmp(emp);
                    setEditRole(emp.role);
                    setEditDesignation(emp.designation);
                    setEditTeamId(emp.teamId);
                  }}
                  className="nvd-btn-secondary text-xs py-1.5 px-3"
                >
                  <Eye className="h-3.5 w-3.5" /> View
                </button>
                {emp.activeSessionDevice && perms.canCreateEmployeeDirectly && emp.id !== currentUser.id && (
                  <button
                    onClick={() => revokeEmployeeSession(emp.id)}
                    className="nvd-btn-ghost text-xs py-1.5 px-2.5"
                  >
                    <LogOut className="h-3.5 w-3.5" /> Revoke
                  </button>
                )}
                {emp.status !== "Inactive" &&
                  emp.role !== "founder" &&
                  emp.id !== currentUser.id &&
                  (perms.canDecideOffboarding || perms.canRecommendOffboarding) && (
                    <button
                      onClick={() => {
                        setOffboardTarget(emp);
                        setOffboardReason("");
                      }}
                      className="nvd-btn-ghost text-xs py-1.5 px-2.5 hover:text-[#ea9a92]"
                    >
                      <UserMinus className="h-3.5 w-3.5" />
                      {perms.canDecideOffboarding ? "Offboard" : "Recommend"}
                    </button>
                  )}
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="nvd-table-head">
              <tr>
                <th className="px-5 py-3.5">Employee & Permanent ID</th>
                <th className="px-4 py-3.5">Role & Team</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Active Single Session</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borderbrown-subtle">
              {employees.map((emp) => (
                <tr key={emp.id} className="hover:bg-mocha-light/30 transition-colors">
                  <td className="px-5 py-3.5">
                    <Link
                      href={`/team/${emp.id}`}
                      className="font-medium text-cream hover:text-caramel-light transition-colors"
                    >
                      {emp.name}
                    </Link>
                    <div className="font-mono text-[11px] text-caramel-light">{emp.employeeId}</div>
                    <div className="text-[11px] text-cream-dim">{emp.email}</div>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="mb-1">
                      <RoleBadge role={emp.role} />
                    </div>
                    <div className="text-xs text-cream-muted">{emp.designation}</div>
                    <div className="text-[11px] text-cream-dim">{emp.teamName}</div>
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge
                      tone={
                        emp.status === "Active"
                          ? "success"
                          : emp.status === "Invited"
                          ? "warning"
                          : "danger"
                      }
                    >
                      {emp.status}
                    </StatusBadge>
                  </td>
                  <td className="px-4 py-3.5 text-xs">
                    {emp.activeSessionDevice ? (
                      <div>
                        <div className="text-cream-muted">{emp.activeSessionDevice}</div>
                        <div className="text-[10px] text-cream-dim">Since {emp.activeSessionAt}</div>
                      </div>
                    ) : (
                      <span className="text-cream-dim">No active session</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          setDetailEmp(emp);
                          setEditRole(emp.role);
                          setEditDesignation(emp.designation);
                          setEditTeamId(emp.teamId);
                        }}
                        className="nvd-btn-ghost text-xs py-1 px-2"
                        title="View / edit employee details"
                      >
                        <Eye className="h-3.5 w-3.5" /> View
                      </button>
                      {emp.activeSessionDevice && perms.canCreateEmployeeDirectly && emp.id !== currentUser.id && (
                        <button
                          onClick={() => revokeEmployeeSession(emp.id)}
                          className="nvd-btn-ghost text-xs py-1 px-2"
                          title="Revoke active session"
                        >
                          <LogOut className="h-3.5 w-3.5" /> Revoke
                        </button>
                      )}
                      {emp.status !== "Inactive" &&
                        emp.role !== "founder" &&
                        emp.id !== currentUser.id &&
                        (perms.canDecideOffboarding || perms.canRecommendOffboarding) && (
                          <button
                            onClick={() => {
                              setOffboardTarget(emp);
                              setOffboardReason("");
                            }}
                            className="nvd-btn-ghost text-xs py-1 px-2 hover:text-[#ea9a92]"
                          >
                            <UserMinus className="h-3.5 w-3.5" />
                            {perms.canDecideOffboarding ? "Offboard" : "Recommend"}
                          </button>
                        )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Request Employee Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65">
          <div className="nvd-card w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl text-cream">
                {perms.canCreateEmployeeDirectly ? "Create Employee Account" : "Request Employee Account"}
              </h3>
              <button onClick={() => setShowCreate(false)} className="text-cream-dim hover:text-cream">
                <X className="h-5 w-5" />
              </button>
            </div>

            {perms.canCreateEmployeeDirectly && (
              <div className="rounded-lg border border-caramel/35 bg-caramel-muted px-3.5 py-2.5 text-xs">
                <span className="text-cream-muted">Auto-generated permanent ID: </span>
                <strong className="font-mono text-caramel-light">{previewId}</strong>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs text-cream-muted">Full Name</label>
                  <input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Omkar Patil"
                    className="nvd-input"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-cream-muted">Registered Email</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="name@nandvora.internal"
                    className="nvd-input"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs text-cream-muted">Role</label>
                  <select
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value as RoleKey })}
                    className="nvd-input"
                  >
                    <option value="team_member">Team Member</option>
                    <option value="intern">Intern</option>
                    <option value="team_leader">Team Leader</option>
                    {currentUser.role === "founder" && (
                      <option value="management">Management</option>
                    )}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-cream-muted">Team</label>
                  <select
                    value={form.teamId}
                    onChange={(e) => setForm({ ...form, teamId: e.target.value })}
                    className="nvd-input"
                  >
                    {teams.map((t) => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs text-cream-muted">Designation</label>
                  <input
                    value={form.designation}
                    onChange={(e) => setForm({ ...form, designation: e.target.value })}
                    placeholder="e.g. Frontend Developer"
                    className="nvd-input"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-cream-muted">Joining Date</label>
                  <input
                    type="date"
                    value={form.joinedDate}
                    onChange={(e) => setForm({ ...form, joinedDate: e.target.value })}
                    className="nvd-input"
                  />
                </div>
              </div>
              {!perms.canCreateEmployeeDirectly && (
                <div>
                  <label className="mb-1 block text-xs text-cream-muted">Justification for Management</label>
                  <textarea
                    value={form.reason}
                    onChange={(e) => setForm({ ...form, reason: e.target.value })}
                    rows={2}
                    className="nvd-input resize-none"
                    required
                  />
                </div>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowCreate(false)} className="nvd-btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="nvd-btn-primary">
                  {perms.canCreateEmployeeDirectly ? "Create & Send Invite" : "Submit to Management"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Employee Detail & Role Editor Modal */}
      {detailEmp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65">
          <div className="nvd-card w-full max-w-lg p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-mono text-xs text-caramel-light">{detailEmp.employeeId}</div>
                <h3 className="font-serif text-2xl text-cream mt-0.5">{detailEmp.name}</h3>
                <p className="text-xs text-cream-dim">{detailEmp.email} · Joined {detailEmp.joinedDate}</p>
              </div>
              <button onClick={() => setDetailEmp(null)} className="text-cream-dim hover:text-cream">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-lg border border-borderbrown bg-espresso-dark p-3.5 text-xs text-cream-muted space-y-1">
              <div><strong className="text-cream">Permanent ID Rule:</strong> IDs never change on promotion or team transfer.</div>
              <div><strong className="text-cream">Assigned Tasks:</strong> {tasks.filter((t) => t.assigneeId === detailEmp.id).length} total</div>
              <div><strong className="text-cream">Reporting Manager:</strong> {detailEmp.reportingManagerName}</div>
            </div>

            {perms.canCreateEmployeeDirectly && detailEmp.role !== "founder" && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const result = updateEmployeeRoleOrTeam(detailEmp.id, {
                    role: editRole,
                    designation: editDesignation,
                    teamId: editTeamId,
                  });
                  setNoticeBanner(
                    result.mode === "requested"
                      ? `Role change for ${detailEmp.name} routed to Founder Approval Centre per PRD v1.2.`
                      : `Updated ${detailEmp.name} (${detailEmp.employeeId}). Permanent ID unchanged.`
                  );
                  setDetailEmp(null);
                }}
                className="space-y-3 border-t border-borderbrown-subtle pt-4"
              >
                <div className="text-xs font-semibold uppercase tracking-wider text-caramel-light">
                  Manage Role, Designation & Team
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs text-cream-muted">Role</label>
                    <select
                      value={editRole}
                      onChange={(e) => setEditRole(e.target.value as RoleKey)}
                      className="nvd-input"
                    >
                      <option value="team_member">Team Member</option>
                      <option value="intern">Intern</option>
                      <option value="team_leader">Team Leader</option>
                      {currentUser.role === "founder" && (
                        <option value="management">Management</option>
                      )}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-cream-muted">Team</label>
                    <select
                      value={editTeamId}
                      onChange={(e) => setEditTeamId(e.target.value)}
                      className="nvd-input"
                    >
                      {teams.map((t) => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-cream-muted">Designation</label>
                  <input
                    value={editDesignation}
                    onChange={(e) => setEditDesignation(e.target.value)}
                    className="nvd-input"
                    required
                  />
                </div>
                {currentUser.role !== "founder" && editRole !== detailEmp.role && (
                  <p className="text-[11px] text-[#ebd08c]">
                    Note: Management role changes require Founder approval and will be submitted to the Approval Centre.
                  </p>
                )}
                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setDetailEmp(null)} className="nvd-btn-secondary">
                    Close
                  </button>
                  <button type="submit" className="nvd-btn-primary">
                    {currentUser.role !== "founder" && editRole !== detailEmp.role
                      ? "Request Role Change"
                      : "Save Changes"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Offboarding Modal */}
      {offboardTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65">
          <div className="nvd-card w-full max-w-md p-6 space-y-4">
            <div className="flex items-center gap-2.5 text-[#ea9a92]">
              <ShieldAlert className="h-5 w-5" />
              <h3 className="font-serif text-xl text-cream">
                {perms.canDecideOffboarding ? "Offboard Employee" : "Recommend Offboarding"}
              </h3>
            </div>
            <p className="text-xs text-cream-muted">
              Target: <strong className="text-cream">{offboardTarget.name}</strong> ({offboardTarget.employeeId}).{" "}
              {perms.canDecideOffboarding
                ? "Deactivates login, revokes active sessions, preserves work history, and notifies Founder."
                : "Sends an offboarding recommendation to Management via the Approval Centre."}
            </p>
            <textarea
              value={offboardReason}
              onChange={(e) => setOffboardReason(e.target.value)}
              rows={3}
              placeholder="Document reason for offboarding..."
              className="nvd-input resize-none"
              required
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setOffboardTarget(null)} className="nvd-btn-secondary">
                Cancel
              </button>
              <button
                onClick={() => {
                  if (!offboardReason.trim()) return;
                  if (perms.canDecideOffboarding) {
                    offboardEmployeeDirect(offboardTarget.id, offboardReason);
                  } else {
                    recommendOffboarding(offboardTarget.id, offboardReason);
                  }
                  setOffboardTarget(null);
                }}
                className="inline-flex items-center justify-center rounded-lg border border-status-danger/50 bg-status-danger/20 px-4 py-2 text-sm font-medium text-[#f2b4ae]"
              >
                {perms.canDecideOffboarding ? "Confirm Offboarding" : "Send Recommendation"}
              </button>
            </div>
          </div>
        </div>
      )}
    </PortalShell>
  );
}
