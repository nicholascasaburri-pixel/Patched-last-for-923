// POC-only: extremely light "session" mock for API routes.
// In a real app, wire up NextAuth. Here we just read a header `x-user` with a JSON payload.
import { Role } from "@prisma/client";

export type Session = { user: { id: string, role: Role } } | null;

export function getSessionFromHeaders(headers: Headers): Session {
  const raw = headers.get("x-user");
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (parsed?.id && parsed?.role) return { user: { id: parsed.id, role: parsed.role as Role } };
    return null;
  } catch {
    return null;
  }
}
