"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { usePortal } from "@/context/PortalContext";
import { WaterLogoCanvas } from "@/components/WaterLogoCanvas";

export default function LoginPage() {
  const router = useRouter();
  const { employees, loginAs } = usePortal();
  const [identifier, setIdentifier] = useState("om@nandvora.internal");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (failedAttempts >= 5) {
      setError("Too many failed attempts. Wait a moment or reset your password.");
      return;
    }
    setLoading(true);
    window.setTimeout(() => {
      const q = identifier.trim().toLowerCase();
      const match = employees.find(
        (emp) =>
          emp.email.toLowerCase() === q || emp.employeeId.toLowerCase() === q
      );
      if (!match) {
        setFailedAttempts((n) => n + 1);
        setError("No authorized NANDVORA account matches that Employee ID or email.");
        setLoading(false);
        return;
      }
      if (match.status === "Inactive") {
        setError("This account has been deactivated. Contact Management or the Founder.");
        setLoading(false);
        return;
      }
      setFailedAttempts(0);
      loginAs(match.id, "Web Browser · Single Active Session");
      router.push("/");
    }, 320);
  };

  return (
    <div className="relative min-h-[100dvh] w-full overflow-x-hidden bg-[#171718] flex flex-col items-center justify-center px-4 py-5 sm:px-8 sm:py-10">
      {/* Moody misty monochrome mountain backdrop */}
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 18%, #6d6f73 0%, #3a3c3f 42%, #191a1c 82%, #0e0e0f 100%)",
        }}
      />

      {/* Multi-layer misty mountain silhouettes (zero external asset failures) */}
      <svg
        className="pointer-events-none fixed inset-0 h-full w-full opacity-95"
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMax slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="m1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#909397" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#46484b" stopOpacity="0.85" />
          </linearGradient>
          <linearGradient id="m2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5c5e62" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#262729" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id="m3" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2c2d30" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#121213" stopOpacity="1" />
          </linearGradient>
          <linearGradient id="m4" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#171718" stopOpacity="0.96" />
            <stop offset="100%" stopColor="#09090a" stopOpacity="1" />
          </linearGradient>
          <linearGradient id="mist" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d4d6d9" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#d4d6d9" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Distant peaks */}
        <path
          d="M0 320 L110 265 L235 305 L360 220 L510 290 L690 245 L840 310 L1020 240 L1190 295 L1360 215 L1510 270 L1600 235 L1600 900 L0 900 Z"
          fill="url(#m1)"
        />
        <rect x="0" y="250" width="1600" height="220" fill="url(#mist)" />

        {/* Mid ridges */}
        <path
          d="M0 410 L140 345 L280 430 L440 360 L600 445 L790 385 L970 460 L1160 355 L1330 415 L1470 340 L1600 390 L1600 900 L0 900 Z"
          fill="url(#m2)"
        />
        <rect x="0" y="420" width="1600" height="190" fill="url(#mist)" opacity="0.55" />

        {/* Foreground dark ridges */}
        <path
          d="M0 540 L180 495 L340 565 L520 510 L710 595 L900 540 L1090 605 L1260 515 L1440 565 L1600 505 L1600 900 L0 900 Z"
          fill="url(#m3)"
        />
        <path
          d="M0 675 L220 640 L430 735 L680 680 L940 745 L1190 665 L1410 725 L1600 660 L1600 900 L0 900 Z"
          fill="url(#m4)"
        />
      </svg>

      {/* Main Split Frosted-Glass Card */}
      <div className="relative z-10 w-full max-w-[960px] rounded-[22px] sm:rounded-[24px] border border-white/15 bg-[#121214]/40 shadow-[0_32px_80px_-20px_rgba(0,0,0,0.8)] overflow-hidden grid grid-cols-1 md:grid-cols-12 backdrop-blur-2xl">
        {/* Left on Desktop / Bottom on Phone: Frosted Glass Form */}
        <div
          className="order-2 md:order-1 md:col-span-6 p-6 sm:p-10 lg:p-12 flex flex-col justify-center relative"
          style={{
            background:
              "linear-gradient(115deg, rgba(84,85,88,0.44) 0%, rgba(44,45,48,0.52) 65%, rgba(16,16,18,0.78) 100%)",
          }}
        >
          <div className="mb-6 sm:mb-8">
            <h1 className="text-[24px] sm:text-[28px] font-semibold tracking-tight text-white">
              Sign in
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-white/65">
              Continue to your NANDVORA workspace
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="rounded-2xl border border-red-400/35 bg-red-500/15 px-4 py-2.5 text-xs text-red-100">
                {error}
              </div>
            )}

            <div>
              <label className="mb-2 block text-xs font-medium text-white/80">
                Employee ID or Email
              </label>
              <input
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="name@nandvora.internal"
                autoComplete="username"
                className="w-full rounded-full border border-white/25 bg-white/10 px-5 py-3 text-sm text-white placeholder:text-white/40 focus:border-white/55 focus:bg-white/15 focus:outline-none transition-colors"
                required
              />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="text-xs font-medium text-white/80">Password</label>
                <Link
                  href="/forgot-password"
                  className="text-xs text-white/75 hover:text-white transition-colors"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="w-full rounded-full border border-white/25 bg-white/10 px-5 py-3 pr-11 text-sm text-white placeholder:text-white/40 focus:border-white/55 focus:bg-white/15 focus:outline-none transition-colors"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass((s) => !s)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-white/60 hover:text-white transition-colors"
                  aria-label="Toggle password visibility"
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || failedAttempts >= 5}
              className="mt-2 w-full rounded-full bg-[#0b0b0c] hover:bg-[#19191c] active:scale-[0.99] disabled:opacity-60 border border-white/10 px-6 py-3.5 text-sm font-medium text-white shadow-lg transition-all inline-flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in…
                </>
              ) : (
                "Sign In"
              )}
            </button>
          </form>

          <div className="mt-7 text-center space-y-1.5">
            <p className="text-xs text-white/55">
              Private internal portal · No public registration
            </p>
            <Link
              href="/activate"
              className="inline-block text-xs font-medium text-white/85 underline underline-offset-4 hover:text-white transition-colors"
            >
              Activate invited account
            </Link>
          </div>
        </div>

        {/* Right on Desktop / Top on Phone: Interactive Water-Ripple NANDVORA Logo Panel */}
        <div className="order-1 md:order-2 md:col-span-6 relative h-[230px] sm:h-[300px] md:h-auto md:min-h-[500px] bg-[#060607] overflow-hidden">
          <WaterLogoCanvas src="/img/logo.jpg" />
        </div>
      </div>
    </div>
  );
}
