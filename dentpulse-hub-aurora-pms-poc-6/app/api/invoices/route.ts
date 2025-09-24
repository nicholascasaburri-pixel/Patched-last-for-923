import { NextRequest, NextResponse } from "next/server";
import { isDemo } from "@/lib/demo";

export async function GET(req: NextRequest) {
  if (isDemo()) {
    const { demoInvoices } = await import("@/lib/demo");
    return NextResponse.json({ invoices: demoInvoices() });
  }
  const { getSessionFromHeaders } = await import("@/lib/auth");
  const { can } = await import("@/lib/rbac");
  const { prisma } = await import("@/lib/db");
  const session = getSessionFromHeaders(req.headers);
  if (!can("read:billing", session?.user)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const patientId = req.nextUrl.searchParams.get("patientId") || undefined;
  const invoices = await prisma.invoice.findMany({
    where: { patientId },
    include: { items: { include: { procedure: true } }, payments: true },
    orderBy: { date: "desc" }
  });
  return NextResponse.json({ invoices });
}

export async function POST(req: NextRequest) {
  if (isDemo()) return NextResponse.json({ note: "DEMO_MODE: write disabled" });
  const { getSessionFromHeaders } = await import("@/lib/auth");
  const { can } = await import("@/lib/rbac");
  const { prisma } = await import("@/lib/db");
  const session = getSessionFromHeaders(req.headers);
  if (!can("write:billing", session?.user)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await req.json();
  const invoice = await prisma.invoice.create({ data: body });
  return NextResponse.json({ invoice }, { status: 201 });
}
