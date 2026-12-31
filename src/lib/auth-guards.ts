import { RoleKey } from "@/lib/types";
import { ROLE_PERMISSIONS, RolePermissions } from "@/lib/rbac";

/**
 * Server-side RBAC assertion helper for Next.js Route Handlers.
 * Throws a structured error when an action is forbidden so API routes
 * never rely on frontend button hiding (PRD v1.2 Section 3 & 16).
 */
export class AuthorizationError extends Error {
  status: number;
  constructor(message: string, status = 403) {
    super(message);
    this.status = status;
  }
}

export function requirePermission(
  role: RoleKey | null | undefined,
  permission: keyof RolePermissions
): void {
  if (!role) {
    throw new AuthorizationError("Authentication required.", 401);
  }
  if (!ROLE_PERMISSIONS[role][permission]) {
    throw new AuthorizationError(
      `Role "${role}" does not have permission "${permission}".`,
      403
    );
  }
}

export function assertNotSelfApproval(
  requesterId: string,
  actorId: string
): void {
  if (requesterId === actorId) {
    throw new AuthorizationError(
      "Self-approval is blocked by NANDVORA security policy.",
      403
    );
  }
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}
