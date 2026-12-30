"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  BookOpen,
  Calendar,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  FolderKanban,
  GitBranch,
  LayoutDashboard,
  Lock,
  LogOut,
  Megaphone,
  Menu,
  Search,
  Settings,
  Shield,
  ShieldCheck,
  TrendingUp,
  UserCircle,
  Users,
  Video,
  Wallet,
  X,
  Activity,
  UserCog,
} from "lucide-react";
import { usePortal } from "@/context/PortalContext";
import { ROLE_LABELS, canSeeNavModule } from "@/lib/rbac";
import { RoleKey } from "@/lib/types";
import { cn } from "@/lib/utils";
import { RoleBadge } from "./ui/Badges";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: "notifications" | "approvals" | "locked";
}

const NAV_GROUPS: Array<{ title: string; items: NavItem[] }> = [
  {
    title: "Overview",
    items: [
      { label: "Dashboard", href: "/", icon: LayoutDashboard },
      { label: "Notifications", href: "/notifications", icon: Bell, badge: "notifications" },
      { label: "Calendar", href: "/calendar", icon: Calendar },
      { label: "Announcements", href: "/announcements", icon: Megaphone },
      { label: "Activity Centre", href: "/activity", icon: Activity },
    ],
  },
  {
    title: "Learning & Work",
    items: [
      { label: "Learning Centre", href: "/learning", icon: BookOpen },
      { label: "Projects", href: "/projects", icon: FolderKanban },
      { label: "Tasks", href: "/tasks", icon: CheckSquare },
    ],
  },
  {
    title: "Governance & People",
    items: [
      { label: "Approval Centre", href: "/approvals", icon: ShieldCheck, badge: "approvals" },
      { label: "Team Directory", href: "/team", icon: Users },
      { label: "Employees", href: "/employees", icon: UserCog },
      { label: "Hierarchy", href: "/hierarchy", icon: GitBranch },
      { label: "Roles & Permissions", href: "/roles", icon: Shield },
    ],
  },
  {
    title: "Operations",
    items: [
      { label: "Attendance", href: "/attendance", icon: Clock },
      { label: "Performance", href: "/performance", icon: TrendingUp },
      { label: "Finance & Payouts", href: "/finance", icon: Wallet },
      { label: "Documents", href: "/documents", icon: FileText },
      { label: "Meetings", href: "/meetings", icon: Video },
      { label: "Leave & Holiday", href: "/leave", icon: Lock, badge: "locked" },
    ],
  },
  {
    title: "System",
    items: [
      { label: "Admin & Audit", href: "/admin", icon: Settings },
      { label: "Profile & Settings", href: "/profile", icon: UserCircle },
    ],
  },
];

export function PortalShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    currentUser,
    isAuthenticated,
    unreadNotifications,
    pendingApprovalsCount,
    switchRolePreview,
    logout,
    hydrated,
  } = usePortal();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showRoleMenu, setShowRoleMenu] = useState(false);

  // Auth routes render standalone
  if (
    pathname === "/login" ||
    pathname === "/forgot-password" ||
    pathname === "/activate"
  ) {
    return <>{children}</>;
  }

  if (hydrated && !isAuthenticated) {
    return (
      <div className="min-h-screen bg-espresso-dark flex items-center justify-center p-6">
        <div className="nvd-card max-w-md w-full p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-caramel/40 bg-caramel-muted text-caramel-light font-serif text-xl font-semibold">
            N
          </div>
          <h1 className="font-serif text-2xl text-cream mb-2">Session Signed Out</h1>
          <p className="text-sm text-cream-muted mb-6">
            This is a private internal NANDVORA portal. Sign in with your Employee ID or registered email to continue.
          </p>
          <button
            onClick={() => router.push("/login")}
            className="nvd-btn-primary w-full"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim().toLowerCase();
    if (!q) return;
    if (q.includes("learn") || q.includes("course") || q.includes("nvd-101")) {
      router.push("/learning");
    } else if (q.includes("approv") || q.includes("req")) {
      router.push("/approvals");
    } else if (q.includes("task")) {
      router.push("/tasks");
    } else if (q.includes("doc")) {
      router.push("/documents");
    } else if (q.includes("fin") || q.includes("pay")) {
      router.push("/finance");
    } else if (q.includes("emp") || q.includes("team")) {
      router.push("/team");
    } else {
      router.push("/projects");
    }
    setSearchQuery("");
  };

  const SidebarContent = (
    <div className="flex h-full flex-col bg-espresso-dark border-r border-borderbrown">
      {/* Brand Header */}
      <div className="flex h-[72px] shrink-0 items-center justify-between border-b border-borderbrown px-5">
        <Link href="/" className="flex items-center gap-3 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-caramel/40 bg-caramel-muted text-caramel-light font-serif text-lg font-semibold">
            N
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <div className="font-serif text-[17px] font-semibold tracking-wide text-cream leading-tight">
                NANDVORA
              </div>
              <div className="text-[10px] uppercase tracking-[0.18em] text-cream-dim">
                Internal Portal · v1.2
              </div>
            </div>
          )}
        </Link>
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="hidden lg:flex h-7 w-7 items-center justify-center rounded-md text-cream-muted hover:bg-mocha hover:text-cream"
          aria-label="Toggle sidebar"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden flex h-8 w-8 items-center justify-center rounded-md text-cream-muted hover:bg-mocha"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation Groups */}
      <nav className="flex-1 overflow-y-auto px-3.5 py-5 space-y-6">
        {NAV_GROUPS.map((group) => {
          const visibleItems = group.items.filter((item) =>
            canSeeNavModule(currentUser.role, item.href)
          );
          if (visibleItems.length === 0) return null;
          return (
            <div key={group.title}>
              {!collapsed && (
                <div className="px-3 mb-2.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-cream-dim">
                  {group.title}
                </div>
              )}
              <div className="space-y-1">
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  const active =
                    item.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      title={collapsed ? item.label : undefined}
                      className={cn(
                        "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] transition-all",
                        active
                          ? "bg-caramel-muted text-caramel-light font-medium border border-caramel/30"
                          : "text-cream-muted hover:bg-mocha hover:text-cream border border-transparent"
                      )}
                    >
                      <Icon
                        className={cn(
                          "h-4 w-4 shrink-0",
                          active ? "text-caramel-light" : "text-cream-dim group-hover:text-cream"
                        )}
                      />
                      {!collapsed && (
                        <>
                          <span className="truncate flex-1">{item.label}</span>
                          {item.badge === "notifications" && unreadNotifications > 0 && (
                            <span className="rounded-full bg-caramel px-1.5 py-0.5 text-[10px] font-semibold text-espresso-deep">
                              {unreadNotifications}
                            </span>
                          )}
                          {item.badge === "approvals" && pendingApprovalsCount > 0 && (
                            <span className="rounded-full border border-status-warning/50 bg-status-warning/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#ebd08c]">
                              {pendingApprovalsCount}
                            </span>
                          )}
                          {item.badge === "locked" && (
                            <Lock className="h-3 w-3 text-cream-dim" />
                          )}
                        </>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      {/* Current User Footer */}
      <div className="border-t border-borderbrown p-3">
        <div className="flex items-center gap-2.5 rounded-lg bg-mocha/60 p-2.5 border border-borderbrown-subtle">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-caramel/20 border border-caramel/40 text-xs font-semibold text-caramel-light">
            {currentUser.avatarInitials}
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-medium text-cream">
                {currentUser.name}
              </div>
              <div className="truncate font-mono text-[10px] text-cream-dim">
                {currentUser.employeeId}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-espresso flex">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden lg:block shrink-0 sticky top-0 h-screen transition-all duration-200",
          collapsed ? "w-[76px]" : "w-[276px]"
        )}
      >
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-[264px] max-w-[82vw] h-full">
            {SidebarContent}
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-[72px] shrink-0 items-center justify-between gap-4 border-b border-borderbrown bg-espresso-dark/90 backdrop-blur-md px-5 sm:px-8 lg:px-10">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden flex h-9 w-9 items-center justify-center rounded-lg border border-borderbrown bg-mocha text-cream"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>

            <form onSubmit={handleSearch} className="relative hidden sm:block max-w-md w-full">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-cream-dim" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search courses, approvals, tasks, documents..."
                className="w-full rounded-lg border border-borderbrown bg-espresso pl-9 pr-3 py-1.5 text-sm text-cream placeholder:text-cream-dim focus:border-caramel focus:outline-none focus:ring-1 focus:ring-caramel"
              />
            </form>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Role Preview Switcher (helps verify PRD v1.2 RBAC rules live) */}
            <div className="relative">
              <button
                onClick={() => setShowRoleMenu((s) => !s)}
                className="inline-flex items-center gap-2 rounded-lg border border-borderbrown bg-mocha px-2.5 py-1.5 text-xs text-cream hover:border-caramel/60 transition-colors"
                title="Switch role view to test RBAC permissions"
              >
                <span className="hidden md:inline text-cream-dim">View as:</span>
                <RoleBadge role={currentUser.role} />
              </button>
              {showRoleMenu && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setShowRoleMenu(false)}
                  />
                  <div className="absolute right-0 mt-2 w-56 z-20 rounded-xl border border-borderbrown bg-espresso-dark p-2 shadow-elevated">
                    <div className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-cream-dim">
                      Test Role Permissions (RBAC)
                    </div>
                    {(
                      ["founder", "management", "team_leader", "team_member", "intern"] as RoleKey[]
                    ).map((r) => (
                      <button
                        key={r}
                        onClick={() => {
                          switchRolePreview(r);
                          setShowRoleMenu(false);
                        }}
                        className={cn(
                          "w-full flex items-center justify-between rounded-lg px-2.5 py-2 text-xs text-left transition-colors",
                          currentUser.role === r
                            ? "bg-caramel-muted text-caramel-light font-medium"
                            : "text-cream-muted hover:bg-mocha hover:text-cream"
                        )}
                      >
                        <span>{ROLE_LABELS[r]}</span>
                        {currentUser.role === r && (
                          <span className="h-1.5 w-1.5 rounded-full bg-caramel" />
                        )}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            <Link
              href="/notifications"
              className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-borderbrown bg-mocha text-cream-muted hover:text-cream hover:border-caramel/60 transition-colors"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadNotifications > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-caramel px-1 text-[10px] font-bold text-espresso-deep">
                  {unreadNotifications}
                </span>
              )}
            </Link>

            <button
              onClick={() => {
                logout();
                router.push("/login");
              }}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-borderbrown bg-mocha text-cream-muted hover:text-[#ea9a92] hover:border-status-danger/50 transition-colors"
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 px-5 py-7 sm:px-8 sm:py-9 lg:px-12 lg:py-10 max-w-[1600px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
