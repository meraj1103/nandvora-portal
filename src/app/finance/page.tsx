"use client";

import React from "react";
import { Lock, Wallet } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/ui/Badges";
import { usePortal } from "@/context/PortalContext";
import { ROLE_LABELS, ROLE_PERMISSIONS } from "@/lib/rbac";
import { formatCurrency, formatDate } from "@/lib/utils";

export default function FinancePage() {
  const { currentUser, finance } = usePortal();
  const perms = ROLE_PERMISSIONS[currentUser.role];

  const visibleRecords = finance.filter((rec) => {
    if (perms.canViewCompanyFinance) return true;
    if (perms.canViewTeamFinance) {
      return rec.category !== "Operations" && rec.category !== "Vendor";
    }
    return rec.employeeId === currentUser.id;
  });

  const totalVisible = visibleRecords.reduce((sum, r) => sum + r.amount, 0);

  return (
    <PortalShell>
      <PageHeader
        eyebrow="Screen 29 · Restricted Financial Ledger"
        title="Finance and Earnings"
        description={
          perms.canViewCompanyFinance
            ? `Full company / authorized finance view for ${ROLE_LABELS[currentUser.role]}.`
            : perms.canViewTeamFinance
            ? "Team Leader view: permitted team payout records only."
            : "Personal view: you can inspect only your own payout records."
        }
        actions={
          <StatusBadge tone={perms.canViewCompanyFinance ? "caramel" : "info"}>
            <Lock className="h-3 w-3" /> {ROLE_LABELS[currentUser.role]} Scope
          </StatusBadge>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="nvd-card p-5">
          <div className="flex items-center justify-between text-xs text-cream-muted uppercase tracking-wider mb-2">
            <span>Visible Total</span>
            <Wallet className="h-4 w-4 text-caramel-light" />
          </div>
          <div className="font-serif text-3xl text-cream">{formatCurrency(totalVisible)}</div>
        </div>
        <div className="nvd-card p-5">
          <div className="text-xs text-cream-muted uppercase tracking-wider mb-2">Paid Records</div>
          <div className="font-serif text-3xl text-[#9bc8a2]">
            {visibleRecords.filter((r) => r.status === "Paid").length}
          </div>
        </div>
        <div className="nvd-card p-5">
          <div className="text-xs text-cream-muted uppercase tracking-wider mb-2">Pending / Scheduled</div>
          <div className="font-serif text-3xl text-[#ebd08c]">
            {visibleRecords.filter((r) => r.status !== "Paid").length}
          </div>
        </div>
      </div>

      <div className="nvd-card overflow-hidden">
        {/* Mobile Card View */}
        <div className="md:hidden divide-y divide-borderbrown-subtle">
          {visibleRecords.map((rec) => (
            <div key={rec.id} className="p-4 space-y-2 text-xs">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-medium text-sm text-cream">{rec.description}</div>
                  <div className="font-mono text-[11px] text-caramel-light">{rec.reference}</div>
                </div>
                <span className="font-mono text-sm font-medium text-cream shrink-0">
                  {formatCurrency(rec.amount, rec.currency)}
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-cream-muted">
                <span>{rec.employeeName || "Company Operations"} · {formatDate(rec.date)}</span>
                <StatusBadge
                  tone={
                    rec.status === "Paid"
                      ? "success"
                      : rec.status === "Pending"
                      ? "warning"
                      : "info"
                  }
                >
                  {rec.status}
                </StatusBadge>
              </div>
            </div>
          ))}
          {visibleRecords.length === 0 && (
            <div className="p-8 text-center text-sm text-cream-muted">
              No personal payout records are published for this account yet.
            </div>
          )}
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="nvd-table-head">
              <tr>
                <th className="px-5 py-3.5">Reference</th>
                <th className="px-4 py-3.5">Description</th>
                <th className="px-4 py-3.5">Recipient / Scope</th>
                <th className="px-4 py-3.5">Date</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borderbrown-subtle">
              {visibleRecords.map((rec) => (
                <tr key={rec.id} className="hover:bg-mocha-light/30">
                  <td className="px-5 py-3.5 font-mono text-xs text-caramel-light">
                    {rec.reference}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="text-cream font-medium">{rec.description}</div>
                    <div className="text-[11px] text-cream-dim">{rec.category} · {rec.period}</div>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-cream-muted">
                    {rec.employeeName || "Company Operations"}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-cream-muted">
                    {formatDate(rec.date)}
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge
                      tone={
                        rec.status === "Paid"
                          ? "success"
                          : rec.status === "Pending"
                          ? "warning"
                          : "info"
                      }
                    >
                      {rec.status}
                    </StatusBadge>
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono font-medium text-cream">
                    {formatCurrency(rec.amount, rec.currency)}
                  </td>
                </tr>
              ))}
              {visibleRecords.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-sm text-cream-muted">
                    No personal payout records are published for this account yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </PortalShell>
  );
}
