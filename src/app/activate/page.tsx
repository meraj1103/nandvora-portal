"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, KeyRound } from "lucide-react";
import { usePortal } from "@/context/PortalContext";

export default function ActivateAccountPage() {
  const router = useRouter();
  const { employees, activateEmployee } = usePortal();
  const invited = employees.filter((e) => e.status === "Invited");
  const [selectedId, setSelectedId] = useState(invited[0]?.id || "");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [done, setDone] = useState(false);

  const handleActivate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId || password.length < 8 || password !== confirm) return;
    activateEmployee(selectedId);
    setDone(true);
  };

  return (
    <div className="min-h-screen bg-espresso-dark flex items-center justify-center p-6">
      <div className="w-full max-w-md space-y-5">
        <div className="nvd-card p-7 space-y-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-caramel/40 bg-caramel-muted text-caramel-light">
            <KeyRound className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-caramel-light mb-1">
              Screen 03 · Single-Use Invitation
            </div>
            <h1 className="font-serif text-2xl text-cream">Activate Employee Account</h1>
            <p className="mt-1 text-sm text-cream-muted">
              No temporary passwords are shared manually. Set your own password to activate your permanent Employee ID.
            </p>
          </div>

          {done ? (
            <div className="space-y-4">
              <div className="rounded-lg border border-status-success/40 bg-status-success/15 p-4 text-sm text-[#b2d8b8] flex gap-2.5">
                <CheckCircle2 className="h-5 w-5 shrink-0" />
                <div>Account activated successfully. This single-use invitation link is now invalidated.</div>
              </div>
              <button onClick={() => router.push("/login")} className="nvd-btn-primary w-full">
                Proceed to Sign In
              </button>
            </div>
          ) : invited.length === 0 ? (
            <div className="rounded-lg border border-borderbrown bg-espresso-dark p-4 text-sm text-cream-muted space-y-3">
              <p>There are no pending invitations waiting to be activated.</p>
              <Link href="/login" className="nvd-btn-secondary w-full">
                Back to Sign In
              </Link>
            </div>
          ) : (
            <form onSubmit={handleActivate} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-cream-muted">
                  Invited Employee Record
                </label>
                <select
                  value={selectedId}
                  onChange={(e) => setSelectedId(e.target.value)}
                  className="nvd-input"
                >
                  {invited.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} — {emp.employeeId}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-cream-muted">
                  Create Password (min 8 chars)
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="nvd-input"
                  minLength={8}
                  required
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-cream-muted">
                  Confirm Password
                </label>
                <input
                  type="password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  className="nvd-input"
                  minLength={8}
                  required
                />
              </div>
              {confirm && password !== confirm && (
                <p className="text-xs text-[#ea9a92]">Passwords do not match.</p>
              )}
              <button type="submit" className="nvd-btn-primary w-full">
                Set Password & Activate Account
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
