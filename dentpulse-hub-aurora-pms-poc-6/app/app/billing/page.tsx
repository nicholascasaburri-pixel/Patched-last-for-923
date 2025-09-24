"use client";
import React, { useEffect, useMemo, useState } from "react";
import MaskedAmount from "@/components/MaskedAmount";

type Invoice = {
  id: string;
  date: string;
  items: { fee: string }[];
  payments: { amount: string }[];
};

function usd(n: number) {
  return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(n);
}

export default function BillingPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [hipaa, setHipaa] = useState(false);

  useEffect(() => {
    (async () => {
      const [inv, org] = await Promise.all([
        fetch("/api/invoices").then(r=>r.json()).then(d=>d.invoices || []),
        fetch("/api/admin/org").then(r=>r.json()),
      ]);
      setInvoices(inv);
      setHipaa(Boolean(org.hipaaMode));
    })();
  }, []);

  const aging = useMemo(() => {
    const now = new Date();
    const buckets = { "0-30": 0, "31-60": 0, "61-90": 0, "90+": 0 };
    for (const inv of invoices) {
      const total = inv.items.reduce((s,i)=> s + Number(i.fee || 0), 0);
      const paid = inv.payments.reduce((s,p)=> s + Number(p.amount || 0), 0);
      const bal = Math.max(0, total - paid);
      const days = Math.floor((now.getTime() - new Date(inv.date).getTime()) / (1000*60*60*24));
      if (bal <= 0) continue;
      if (days <= 30) buckets["0-30"] += bal;
      else if (days <= 60) buckets["31-60"] += bal;
      else if (days <= 90) buckets["61-90"] += bal;
      else buckets["90+"] += bal;
    }
    const totalAR = Object.values(buckets).reduce((a,b)=>a+b,0);
    return { buckets, totalAR };
  }, [invoices]);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white border p-6">
        <h2 className="text-lg font-semibold mb-2">Accounts Receivable (Aging)</h2>
        <div className="grid md:grid-cols-5 gap-4">
          <div className="rounded-xl border p-4 text-center">
            <div className="text-xs uppercase text-slate-500">Total AR</div>
            <div className="text-2xl font-semibold"><MaskedAmount amount={aging.totalAR} masked={hipaa} /></div>
          </div>
          {Object.entries(aging.buckets).map(([k,v]) => (
            <div key={k} className="rounded-xl border p-4 text-center">
              <div className="text-xs uppercase text-slate-500">{k} days</div>
              <div className="text-xl font-semibold"><MaskedAmount amount={v} masked={hipaa} /></div>
            </div>
          ))}
        </div>
        {hipaa && <p className="text-xs mt-2 text-slate-500">Aging totals masked in HIPAA Mode.</p>}
      </div>
    </div>
  );
}
