import React from "react";
import { cn } from "@/lib/utils";
import { ApprovalStatus, AssignmentStatus, RoleKey, TaskStatus } from "@/lib/types";
import { ROLE_LABELS } from "@/lib/rbac";

export function StatusBadge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: "neutral" | "caramel" | "success" | "warning" | "danger" | "info" | "locked";
  className?: string;
}) {
  const tones = {
    neutral: "border-borderbrown bg-espresso-soft text-cream-muted",
    caramel: "border-caramel/40 bg-caramel-muted text-caramel-light",
    success: "border-status-success/40 bg-status-success/15 text-[#9bc8a2]",
    warning: "border-status-warning/40 bg-status-warning/15 text-[#ebd08c]",
    danger: "border-status-danger/45 bg-status-danger/15 text-[#ea9a92]",
    info: "border-status-info/40 bg-status-info/15 text-[#a7c6da]",
    locked: "border-borderbrown bg-espresso-dark text-cream-dim",
  };
  return (
    <span className={cn("nvd-badge", tones[tone], className)}>{children}</span>
  );
}

export function ApprovalStatusBadge({ status }: { status: ApprovalStatus }) {
  const tone =
    status === "Approved"
      ? "success"
      : status === "Rejected"
      ? "danger"
      : "warning";
  return <StatusBadge tone={tone}>{status}</StatusBadge>;
}

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  const tone =
    status === "Completed"
      ? "success"
      : status === "In Review"
      ? "caramel"
      : status === "In Progress"
      ? "info"
      : "neutral";
  return <StatusBadge tone={tone}>{status}</StatusBadge>;
}

export function AssignmentStatusBadge({ status }: { status: AssignmentStatus }) {
  const tone =
    status === "Evaluated"
      ? "success"
      : status === "Submitted" || status === "Under Review"
      ? "caramel"
      : status === "Revision Required"
      ? "danger"
      : status === "In Progress"
      ? "info"
      : "neutral";
  return <StatusBadge tone={tone}>{status}</StatusBadge>;
}

export function RoleBadge({ role }: { role: RoleKey }) {
  const tone =
    role === "founder"
      ? "caramel"
      : role === "management"
      ? "info"
      : role === "team_leader"
      ? "success"
      : "neutral";
  return <StatusBadge tone={tone}>{ROLE_LABELS[role]}</StatusBadge>;
}
