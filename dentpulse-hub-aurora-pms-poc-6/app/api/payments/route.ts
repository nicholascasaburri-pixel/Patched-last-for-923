import { NextRequest, NextResponse } from "next/server";
import { isDemo } from "@/lib/demo";

export async function POST(req: NextRequest) {
  if (isDemo()) return NextResponse.json({ note: "DEMO_MODE: write disabled" });
  const { prisma } = await import("@/lib/db");
  const body = await req.json();
  const payment = await prisma.payment.create({ data: body });
  return NextResponse.json({ payment }, { status: 201 });
}
