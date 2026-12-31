import { Task } from "./types";

const MONTHS = [
  "JAN", "FEB", "MAR", "APR", "MAY", "JUN",
  "JUL", "AUG", "SEP", "OCT", "NOV", "DEC",
];

/**
 * Generates permanent Employee ID per PRD v1.2 Section 5:
 * NVD-MONTH-YEAR-EMPLOYEE_NAME (with -01, -02 suffix on duplicates)
 */
export function generateEmployeeId(
  name: string,
  joinedDate: string,
  existingIds: string[]
): string {
  const d = joinedDate ? new Date(joinedDate) : new Date();
  const month = MONTHS[isNaN(d.getMonth()) ? 11 : d.getMonth()];
  const year = isNaN(d.getFullYear()) ? 2026 : d.getFullYear();
  const cleanName = name
    .trim()
    .split(/\s+/)[0]
    .replace(/[^a-zA-Z0-9]/g, "")
    .toUpperCase() || "MEMBER";

  const base = `NVD-${month}-${year}-${cleanName}`;
  if (!existingIds.includes(base)) return base;

  let counter = 1;
  while (existingIds.includes(`${base}-${String(counter).padStart(2, "0")}`)) {
    counter += 1;
  }
  return `${base}-${String(counter).padStart(2, "0")}`;
}

/**
 * PRD v1.2 Section 11:
 * When deadline passes, display Overdue label WITHOUT changing underlying status.
 * Extending the deadline to the future removes the Overdue label.
 */
export function isTaskOverdue(task: Pick<Task, "deadline" | "status">): boolean {
  if (task.status === "Completed") return false;
  const today = new Date("2026-12-30T00:00:00");
  const due = new Date(`${task.deadline}T23:59:59`);
  return due < today;
}

export function formatCurrency(amount: number, currency = "INR"): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/**
 * Only allows safe http:// or https:// external links (blocks javascript:/data: XSS).
 */
export function safeExternalUrl(raw?: string): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}
