import { NextRequest, NextResponse } from "next/server";
import { isDemo } from "@/lib/demo";

export async function GET(req: NextRequest) {
  if (isDemo()) {
    const { demoAppointmentsRange } = await import("@/lib/demo");
    const start = req.nextUrl.searchParams.get("start") || req.nextUrl.searchParams.get("day") || undefined;
    const end = req.nextUrl.searchParams.get("end") || undefined;
    return NextResponse.json({ appointments: demoAppointmentsRange(start as any, end as any) });
  }
  const { prisma } = await import("@/lib/db");
  const day = req.nextUrl.searchParams.get("day");
  const startParam = req.nextUrl.searchParams.get("start");
  const endParam = req.nextUrl.searchParams.get("end");
  const where: any = {};
  if (startParam && endParam) {
    const start = new Date(startParam);
    const end = new Date(endParam);
    where.start = { gte: start, lt: end };
  } else if (day) {
    const start = new Date(day);
    const end = new Date(start); end.setDate(end.getDate() + 1);
    where.start = { gte: start, lt: end };
  }
  const appts = await prisma.appointment.findMany({
    where,
    include: { patient: true, provider: true },
    orderBy: { start: "asc" }
  });
  return NextResponse.json({ appointments: appts });
}

export async function POST(req: NextRequest) {
  if (isDemo()) return NextResponse.json({ note: "DEMO_MODE: write disabled" });
  const { getSessionFromHeaders } = await import("@/lib/auth");
  const { can } = await import("@/lib/rbac");
  const { prisma } = await import("@/lib/db");
  const session = getSessionFromHeaders(req.headers);
  if (!can("write:schedule", session?.user)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await req.json();
  const created = await prisma.appointment.create({ data: body });
  return NextResponse.json({ appointment: created }, { status: 201 });
}
