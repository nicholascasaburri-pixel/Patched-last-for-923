import { NextRequest, NextResponse } from "next/server";
import { isDemo } from "@/lib/demo";

let hipaaDemo = false;

export async function GET() {
  if (isDemo()) return NextResponse.json({ hipaaMode: hipaaDemo, orgName: "Demo Org" });
  const { prisma } = await import("@/lib/db");
  const setting = await prisma.orgSetting.findFirst();
  return NextResponse.json({ hipaaMode: setting?.hipaaMode ?? false, orgName: setting?.orgName ?? null });
}

export async function PATCH(req: NextRequest) {
  const body = await req.json();
  if (isDemo()) {
    hipaaDemo = Boolean(body?.hipaaMode);
    return NextResponse.json({ hipaaMode: hipaaDemo });
  }
  const { prisma } = await import("@/lib/db");
  const hipaaMode = Boolean(body?.hipaaMode);
  const updated = await prisma.orgSetting.upsert({
    where: { id: "singleton" },
    create: { id: "singleton", hipaaMode },
    update: { hipaaMode }
  });
  return NextResponse.json({ hipaaMode: updated.hipaaMode });
}
