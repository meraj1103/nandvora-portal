"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Mail } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  return (
    <div className="min-h-screen bg-espresso-dark flex items-center justify-center p-6">
      <div className="w-full max-w-md space-y-5">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs text-cream-muted hover:text-caramel-light"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign In
        </Link>
        <div className="nvd-card p-7 space-y-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-caramel/40 bg-caramel-muted text-caramel-light">
            <Mail className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-serif text-2xl text-cream">Reset Password</h1>
            <p className="mt-1 text-sm text-cream-muted">
              Enter your registered NANDVORA email. We will dispatch a time-limited, single-use recovery link.
            </p>
          </div>
          {sent ? (
            <div className="rounded-lg border border-status-success/40 bg-status-success/15 p-4 text-sm text-[#b2d8b8] flex gap-2.5">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <div>
                Recovery instructions queued for <strong>{email}</strong>. Resetting your password will automatically revoke all active device sessions.
              </div>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSent(true);
              }}
              className="space-y-4"
            >
              <div>
                <label className="mb-1.5 block text-xs font-medium text-cream-muted">
                  Registered Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@nandvora.internal"
                  className="nvd-input"
                  required
                />
              </div>
              <button type="submit" className="nvd-btn-primary w-full">
                Send Recovery Link
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
