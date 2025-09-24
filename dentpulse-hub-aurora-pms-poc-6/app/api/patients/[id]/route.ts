import { NextRequest, NextResponse } from "next/server";
import { isDemo } from "@/lib/demo";

export async function GET(_req: NextRequest, { params }: { params: { id: string }}) {
  if (isDemo()) {
    const { demoPatients } = await import("@/lib/demo");
    const p = demoPatients().find(x => x.id === params.id) || demoPatients()[0];
    return NextResponse.json({ patient: { ...p, notes: [], files: [], invoices: [], coverages: [] } });
  }
  const { prisma } = await import("@/lib/db");
  const patient = await prisma.patient.findUnique({
    where: { id: params.id },
    include: { coverages: true, invoices: true, notes: true, files: true }
  });
  if (!patient) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ patient });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string }}) {
  if (isDemo()) return NextResponse.json({ note: "DEMO_MODE: write disabled" });
  const { getSessionFromHeaders } = await import("@/lib/auth");
  const { can } = await import("@/lib/rbac");
  const { prisma } = await import("@/lib/db");
  const { audit } = await import("@/lib/audit");
  const session = getSessionFromHeaders(req.headers);
  if (!can("write:patients", session?.user)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await req.json();
  const before = await prisma.patient.findUnique({ where: { id: params.id } });
  const updated = await prisma.patient.update({ where: { id: params.id }, data: body });
  await audit(session?.user.id ?? null, "patient.update", params.id, before, updated);
  return NextResponse.json({ patient: updated });
}
