"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Lock, ShieldCheck } from "lucide-react";
import { usePortal } from "@/context/PortalContext";
import { ROLE_LABELS } from "@/lib/rbac";

export default function LoginPage() {
  const router = useRouter();
  const { employees, loginAs } = usePortal();
  const [identifier, setIdentifier] = useState("om@nandvora.internal");
  const [password, setPassword] = useState("••••••••••••");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const q = identifier.trim().toLowerCase();
    const match = employees.find(
      (emp) =>
        emp.email.toLowerCase() === q || emp.employeeId.toLowerCase() === q
    );
    if (!match) {
      setError("No authorized NANDVORA account matches that Employee ID or email.");
      return;
    }
    if (match.status === "Inactive") {
      setError("This account has been deactivated. Contact Management or the Founder.");
      return;
    }
    loginAs(match.id, "Web Browser · Single Active Session");
    router.push("/");
  };

  return (
    <div className="min-h-screen bg-espresso-dark flex flex-col lg:flex-row">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex lg:w-[46%] flex-col justify-between border-r border-borderbrown bg-espresso p-12 relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 25%, #C68B59 0%, transparent 45%), radial-gradient(circle at 80% 80%, #D9AA7C 0%, transparent 40%)",
          }}
        />
        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-caramel/40 bg-caramel-muted text-caramel-light font-serif text-xl font-semibold">
            N
          </div>
          <div>
            <div className="font-serif text-xl tracking-wide text-cream">NANDVORA</div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-cream-dim">
              Internal Operating Portal
            </div>
          </div>
        </div>

        <div className="relative z-10 max-w-md space-y-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-caramel-light">
            Private Enterprise Workspace · PRD v1.2
          </p>
          <h1 className="font-serif text-4xl font-medium leading-[1.18] text-cream">
            People, projects, learning, and approvals under one roof.
          </h1>
          <p className="text-sm text-cream-muted leading-relaxed">
            Public signup is disabled. Every account is created by authorized leadership and protected by a strict single active session policy.
          </p>
          <div className="pt-4 grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-lg border border-borderbrown bg-mocha/60 p-3.5">
              <div className="text-caramel-light font-medium mb-1">Single Active Device</div>
              <div className="text-cream-muted">New logins automatically terminate prior sessions.</div>
            </div>
            <div className="rounded-lg border border-borderbrown bg-mocha/60 p-3.5">
              <div className="text-caramel-light font-medium mb-1">Server-Enforced RBAC</div>
              <div className="text-cream-muted">Four-tier hierarchy from Founder to Intern.</div>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-2 text-xs text-cream-dim">
          <ShieldCheck className="h-4 w-4 text-caramel" />
          <span>Authorized personnel only · All sessions audited</span>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-6">
          <div className="lg:hidden flex items-center gap-3 mb-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-caramel/40 bg-caramel-muted text-caramel-light font-serif text-lg font-semibold">
              N
            </div>
            <span className="font-serif text-xl text-cream">NANDVORA</span>
          </div>

          <div>
            <h2 className="font-serif text-2xl sm:text-3xl text-cream">Sign in</h2>
            <p className="mt-1.5 text-sm text-cream-muted">
              Enter your permanent Employee ID or registered company email.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="nvd-card p-6 space-y-4">
            {error && (
              <div className="rounded-lg border border-status-danger/45 bg-status-danger/15 px-3.5 py-2.5 text-xs text-[#f0aca6]">
                {error}
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-medium text-cream-muted">
                Employee ID or Registered Email
              </label>
              <input
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="NVD-DEC-2026-OM or name@nandvora.internal"
                className="nvd-input"
                required
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-xs font-medium text-cream-muted">Password</label>
                <Link
                  href="/forgot-password"
                  className="text-xs text-caramel-light hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="nvd-input pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-cream-dim hover:text-cream"
                  aria-label="Toggle password visibility"
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button type="submit" className="nvd-btn-primary w-full py-2.5">
              <Lock className="h-4 w-4" />
              Sign In to Portal
            </button>
          </form>

          {/* Quick Role Demo Accounts */}
          <div className="nvd-card-soft p-4 space-y-2.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-cream-dim">
              Quick Sign-In (Internal Accounts)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {employees
                .filter((e) => e.status === "Active")
                .slice(0, 4)
                .map((e) => (
                  <button
                    key={e.id}
                    type="button"
                    onClick={() => {
                      loginAs(e.id, "Web Browser · Quick Switch");
                      router.push("/");
                    }}
                    className="rounded-lg border border-borderbrown bg-espresso-dark px-3 py-2 text-left hover:border-caramel/60 transition-colors"
                  >
                    <div className="text-xs font-medium text-cream truncate">{e.name}</div>
                    <div className="text-[10px] text-caramel-light">{ROLE_LABELS[e.role]}</div>
                  </button>
                ))}
            </div>
            <div className="pt-1 text-center">
              <Link href="/activate" className="text-xs text-cream-muted hover:text-caramel-light underline">
                Have an employee activation link? Activate account →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
