import { NextRequest, NextResponse } from "next/server";
import { isDemo } from "@/lib/demo";

// DEMO: list & create
export async function GET(req: NextRequest) {
  if (isDemo()) {
    const q = req.nextUrl.searchParams.get("q") || "";
    const { demoPatients } = await import("@/lib/demo");
    return NextResponse.json({ patients: demoPatients(q) });
  }
  const { prisma } = await import("@/lib/db");
  const q = req.nextUrl.searchParams.get("q") || "";
  const patients = await prisma.patient.findMany({
    where: {
      OR: [
        { firstName: { contains: q, mode: "insensitive" } },
        { lastName: { contains: q, mode: "insensitive" } },
        { email: { contains: q, mode: "insensitive" } },
      ]
    },
    take: 50,
    orderBy: { updatedAt: "desc" }
  });
  return NextResponse.json({ patients });
}

export async function POST(req: NextRequest) {
  if (isDemo()) return NextResponse.json({ note: "DEMO_MODE: write disabled" });
  const { getSessionFromHeaders } = await import("@/lib/auth");
  const { can } = await import("@/lib/rbac");
  const { prisma } = await import("@/lib/db");
  const { audit } = await import("@/lib/audit");
  const session = getSessionFromHeaders(req.headers);
  if (!can("write:patients", session?.user)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await req.json();
  const created = await prisma.patient.create({ data: body });
  await audit(session?.user.id ?? null, "patient.create", created.id, null, created);
  return NextResponse.json({ patient: created }, { status: 201 });
}
