import { NextResponse } from "next/server";
import { isDemo } from "@/lib/demo";

export async function GET() {
  if (isDemo()) {
    return NextResponse.json({ codes: [
      { id: "pc1", code: "D0120", description: "Periodic oral evaluation", defaultFee: 65.00 },
      { id: "pc2", code: "D0150", description: "Comprehensive oral evaluation", defaultFee: 95.00 },
      { id: "pc3", code: "D1110", description: "Prophylaxis - adult", defaultFee: 110.00 },
      { id: "pc4", code: "D2391", description: "Resin-based composite - one surface, posterior", defaultFee: 180.00 },
    ]});
  }
  const { prisma } = await import("@/lib/db");
  const codes = await prisma.procedureCode.findMany({ orderBy: { code: "asc" }, take: 200 });
  return NextResponse.json({ codes });
}
