import { NextResponse } from "next/server";
import { isDemo } from "@/lib/demo";

export async function GET() {
  if (isDemo()) {
    const { demoInvoices } = await import("@/lib/demo");
    const invoices = demoInvoices();
    let totalFees = 0; let totalPayments = 0;
    for (const inv of invoices) {
      for (const item of inv.items) totalFees += Number(item.fee || 0);
      for (const pay of inv.payments) totalPayments += Number(pay.amount || 0);
    }
    return NextResponse.json({ ar: totalFees - totalPayments });
  }
  const { prisma } = await import("@/lib/db");
  const invoices = await prisma.invoice.findMany({ include: { items: true, payments: true } });
  let totalFees = 0; let totalPayments = 0;
  for (const inv of invoices) {
    for (const item of inv.items) totalFees += Number(item.fee || 0);
    for (const pay of inv.payments) totalPayments += Number(pay.amount || 0);
  }
  const ar = totalFees - totalPayments;
  return NextResponse.json({ ar });
}
