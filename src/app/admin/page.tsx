"use client";

import React, { useState } from "react";
import { Check, Palette, RotateCcw, Shield, ShieldCheck } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { PageHeader } from "@/components/PageHeader";
import { RoleBadge, StatusBadge } from "@/components/ui/Badges";
import { PORTAL_THEMES, usePortal } from "@/context/PortalContext";
import { ROLE_PERMISSIONS } from "@/lib/rbac";
import { cn } from "@/lib/utils";

export default function AdminAuditPage() {
  const {
    currentUser,
    companyTheme,
    setCompanyTheme,
    policies,
    auditLogs,
    updatePolicyBackup,
    resetDemoData,
  } = usePortal();
  const perms = ROLE_PERMISSIONS[currentUser.role];
  const [editingId, setEditingId] = useState<string | null>(null);
  const [backupVal, setBackupVal] = useState("");

  if (!perms.canViewAdminAndAudit) {
    return (
      <PortalShell>
        <div className="nvd-card max-w-lg mx-auto p-8 text-center mt-10 space-y-3">
          <Shield className="mx-auto h-8 w-8 text-cream-dim" />
          <h1 className="font-serif text-2xl text-cream">Restricted Administration</h1>
          <p className="text-sm text-cream-muted">
            Admin Settings, Approval Policies, and Audit Logs require Founder or authorized Management privileges.
          </p>
        </div>
      </PortalShell>
    );
  }

  return (
    <PortalShell>
      <PageHeader
        eyebrow="Screen 32 · Governance & Security"
        title="Admin Settings and Audit Logs"
        description="Configure approval policies and backup approvers without code changes. Review immutable audit records across authentication, approvals, documents, and employee lifecycle."
        actions={
          <button onClick={resetDemoData} className="nvd-btn-secondary text-xs">
            <RotateCcw className="h-3.5 w-3.5" /> Reset Demo Data
          </button>
        }
      />

      {/* Company-Wide Theme Changer */}
      <section className="mb-8 nvd-card p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-caramel/40 bg-caramel-muted text-caramel-light">
              <Palette className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-serif text-xl text-cream">Company-Wide Theme</h2>
              <p className="text-xs text-cream-dim mt-0.5">
                Changes the portal appearance for every screen and user session (recorded in Audit Logs).
              </p>
            </div>
          </div>
          <StatusBadge tone="caramel">
            Active: {PORTAL_THEMES.find((t) => t.id === companyTheme)?.name || "Espresso & Caramel"}
          </StatusBadge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {PORTAL_THEMES.map((theme) => {
            const active = companyTheme === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => setCompanyTheme(theme.id)}
                className={cn(
                  "text-left rounded-2xl border p-4 transition-all space-y-3",
                  active
                    ? "border-caramel bg-caramel-muted ring-1 ring-caramel/50"
                    : "border-borderbrown bg-espresso-dark hover:border-caramel/50"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {theme.swatches.map((hex) => (
                      <span
                        key={hex}
                        className="h-6 w-6 rounded-full border border-black/20 shadow-sm"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                  {active ? (
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-caramel text-espresso-deep">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  ) : (
                    <span className="text-[11px] text-cream-dim">{theme.mode}</span>
                  )}
                </div>
                <div>
                  <div className="text-sm font-semibold text-cream">{theme.name}</div>
                  <p className="mt-1 text-xs text-cream-muted leading-relaxed">
                    {theme.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Configurable Approval Policies */}
      <section className="mb-8 nvd-card overflow-hidden">
        <div className="px-5 py-4 border-b border-borderbrown flex items-center gap-2.5">
          <ShieldCheck className="h-5 w-5 text-caramel-light" />
          <div>
            <h2 className="font-serif text-xl text-cream">Configurable Approval Policies</h2>
            <p className="text-xs text-cream-dim">
              PRD v1.2 Section 9 — Backup approvers will be declared later and logged when acting.
            </p>
          </div>
        </div>
        {/* Mobile Card View */}
        <div className="md:hidden divide-y divide-borderbrown-subtle">
          {policies.map((p) => (
            <div key={p.id} className="p-4 space-y-2 text-xs">
              <div className="flex items-start justify-between gap-2">
                <div className="font-medium text-sm text-cream">{p.category}</div>
                <StatusBadge tone={p.delegatedToManagement ? "info" : "caramel"}>
                  {p.delegatedToManagement ? "Delegated" : "Founder"}
                </StatusBadge>
              </div>
              <p className="text-cream-dim">{p.notes}</p>
              <div className="space-y-1 text-cream-muted pt-1">
                <div><strong className="text-cream">Routine:</strong> {p.routineApprover}</div>
                <div><strong className="text-cream">Major:</strong> {p.majorApprover}</div>
                <div>
                  <strong className="text-cream">Backup:</strong>{" "}
                  <button
                    onClick={() => {
                      setEditingId(p.id);
                      setBackupVal(p.backupApprover);
                    }}
                    className="text-caramel-light hover:underline"
                  >
                    {p.backupApprover}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="nvd-table-head">
              <tr>
                <th className="px-5 py-3">Category</th>
                <th className="px-4 py-3">Routine Approver</th>
                <th className="px-4 py-3">Major Approver</th>
                <th className="px-4 py-3">Backup Approver</th>
                <th className="px-4 py-3 text-right">Policy</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borderbrown-subtle">
              {policies.map((p) => (
                <tr key={p.id} className="hover:bg-mocha-light/30">
                  <td className="px-5 py-3.5">
                    <div className="font-medium text-cream">{p.category}</div>
                    <div className="text-[11px] text-cream-dim">{p.notes}</div>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-cream-muted">{p.routineApprover}</td>
                  <td className="px-4 py-3.5 text-xs text-cream-muted">{p.majorApprover}</td>
                  <td className="px-4 py-3.5 text-xs">
                    {editingId === p.id ? (
                      <div className="flex items-center gap-2">
                        <input
                          value={backupVal}
                          onChange={(e) => setBackupVal(e.target.value)}
                          className="nvd-input py-1 px-2 text-xs w-36"
                          placeholder="Approver name"
                        />
                        <button
                          onClick={() => {
                            updatePolicyBackup(p.id, backupVal || "Not Declared Yet");
                            setEditingId(null);
                          }}
                          className="text-xs text-caramel-light font-medium"
                        >
                          Save
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          setEditingId(p.id);
                          setBackupVal(p.backupApprover);
                        }}
                        className="text-caramel-light hover:underline"
                      >
                        {p.backupApprover}
                      </button>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <StatusBadge tone={p.delegatedToManagement ? "info" : "caramel"}>
                      {p.delegatedToManagement ? "Delegated" : "Founder Controlled"}
                    </StatusBadge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Audit Logs */}
      <section className="nvd-card overflow-hidden">
        <div className="px-5 py-4 border-b border-borderbrown">
          <h2 className="font-serif text-xl text-cream">Security Audit Log</h2>
          <p className="text-xs text-cream-dim">{auditLogs.length} recorded administrative events</p>
        </div>
        {/* Mobile Card View */}
        <div className="md:hidden divide-y divide-borderbrown-subtle">
          {auditLogs.map((log) => (
            <div key={log.id} className="p-4 space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] text-caramel-light">{log.action}</span>
                <span className="font-mono text-[10px] text-cream-dim">{log.timestamp}</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium text-cream">{log.actor}</span>
                <RoleBadge role={log.actorRole} />
              </div>
              <p className="text-cream-muted">{log.detail}</p>
              <div className="text-[10px] text-cream-dim">{log.module} · {log.target}</div>
            </div>
          ))}
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="nvd-table-head">
              <tr>
                <th className="px-5 py-3">Timestamp</th>
                <th className="px-4 py-3">Actor</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Target</th>
                <th className="px-4 py-3">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borderbrown-subtle">
              {auditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-mocha-light/30">
                  <td className="px-5 py-3 font-mono text-[11px] text-cream-dim whitespace-nowrap">
                    {log.timestamp}
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-xs font-medium text-cream">{log.actor}</div>
                    <RoleBadge role={log.actorRole} />
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-mono text-[11px] text-caramel-light">{log.action}</span>
                    <div className="text-[10px] text-cream-dim">{log.module}</div>
                  </td>
                  <td className="px-4 py-3 font-mono text-[11px] text-cream-muted">{log.target}</td>
                  <td className="px-4 py-3 text-xs text-cream-muted max-w-sm">{log.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </PortalShell>
  );
}
