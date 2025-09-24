import { Role } from "@prisma/client";

export type SessionUser = { id: string; role: Role };

export function can(action: string, user?: SessionUser): boolean {
  // Very light RBAC for POC
  if (!user) return false;
  if (user.role === "OWNER") return true;

  const map: Record<Role, string[]> = {
    OWNER: ["*"],
    PROVIDER: ["read:patients", "write:notes", "read:schedule", "read:billing"],
    FRONT_DESK: ["read:patients", "write:patients", "read:schedule", "write:schedule"],
    BILLER: ["read:billing", "write:billing", "read:patients"]
  };
  const allowed = map[user.role] || [];
  return allowed.includes("*") || allowed.includes(action);
}
