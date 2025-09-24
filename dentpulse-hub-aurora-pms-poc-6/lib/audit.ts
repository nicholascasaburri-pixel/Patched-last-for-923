import { prisma } from "./db";

export async function audit(actorId: string | null, action: string, subjectId?: string | null, before?: any, after?: any) {
  try {
    await prisma.auditLog.create({
      data: { actorId: actorId ?? undefined, action, subjectId: subjectId ?? undefined, before, after },
    });
  } catch (e) {
    console.error("Audit log failed", e);
  }
}
