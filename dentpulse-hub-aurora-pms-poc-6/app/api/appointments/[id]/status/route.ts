import { NextRequest, NextResponse } from "next/server";
import { isDemo } from "@/lib/demo";

export async function PATCH(req: NextRequest, { params }: { params: { id: string }}) {
  if (isDemo()) return NextResponse.json({ note: "DEMO_MODE: write disabled" });
  const { prisma } = await import("@/lib/db");
  const { status } = await req.json();
  const updated = await prisma.appointment.update({
    where: { id: params.id },
    data: { status }
  });
  return NextResponse.json({ appointment: updated });
}
