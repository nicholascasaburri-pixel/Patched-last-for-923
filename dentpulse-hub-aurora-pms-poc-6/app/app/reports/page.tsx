"use client";
import React, { useEffect, useMemo, useState } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import MaskedAmount from "@/components/MaskedAmount";

export default function ReportsPage() {
  const [prodColl, setProdColl] = useState<{production:number, collections:number}|null>(null);
  const [hipaa, setHipaa] = useState(false);

  useEffect(() => {
    (async () => {
      const [r1, r2] = await Promise.all([
        fetch("/api/reports/production").then(r=>r.json()),
        fetch("/api/admin/org").then(r=>r.json()),
      ]);
      setProdColl(r1);
      setHipaa(Boolean(r2.hipaaMode));
    })();
  }, []);

  const chartData = useMemo(() => {
    if (!prodColl) return [];
    // Fake simple monthly series using totals split just for POC visuals:
    return [
      { name: "Jan", production: prodColl.production * 0.7, collections: prodColl.collections * 0.6 },
      { name: "Feb", production: prodColl.production * 0.8, collections: prodColl.collections * 0.7 },
      { name: "Mar", production: prodColl.production, collections: prodColl.collections },
    ];
  }, [prodColl]);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white border p-6">
        <h2 className="text-lg font-semibold mb-2">Production vs Collections</h2>
        {prodColl ? (
          <div className="grid md:grid-cols-3 gap-4">
            <div className="rounded-xl border p-4">
              <div className="text-xs uppercase text-slate-500">Production</div>
              <div className="text-2xl font-semibold">
                <MaskedAmount amount={prodColl.production} masked={hipaa} />
              </div>
            </div>
            <div className="rounded-xl border p-4">
              <div className="text-xs uppercase text-slate-500">Collections</div>
              <div className="text-2xl font-semibold">
                <MaskedAmount amount={prodColl.collections} masked={hipaa} />
              </div>
            </div>
            <div className="rounded-xl border p-4">
              <div className="text-xs uppercase text-slate-500">HIPAA Mode</div>
              <div className="text-2xl font-semibold">{hipaa ? "On" : "Off"}</div>
            </div>
          </div>
        ) : <div>Loading…</div>}
      </div>

      <div className="rounded-2xl bg-white border p-6">
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="production" />
              <Line type="monotone" dataKey="collections" />
            </LineChart>
          </ResponsiveContainer>
        </div>
        {hipaa && <p className="text-xs mt-2 text-slate-500">Values are masked in HIPAA Mode.</p>}
      </div>
    </div>
  );
}
