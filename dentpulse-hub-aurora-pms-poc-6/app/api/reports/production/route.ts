import { NextResponse } from "next/server";
import { isDemo } from "@/lib/demo";

export async function GET() {
  if (isDemo()) {
    const { demoProductionCollections } = await import("@/lib/demo");
    return NextResponse.json(demoProductionCollections());
  }
  const { prisma } = await import("@/lib/db");
  const invoices = await prisma.invoice.findMany({ include: { items: true, payments: true } });
  const production: number = (invoices as any[]).reduce((sum: number, inv: any) => sum + (inv.items as any[]).reduce((s: number, i: any) => s + Number(i.fee || 0), 0), 0);
  const collections: number = (invoices as any[]).reduce((sum: number, inv: any) => sum + (inv.payments as any[]).reduce((s: number, p: any) => s + Number(p.amount || 0), 0), 0);
  return NextResponse.json({ production, collections });
}
