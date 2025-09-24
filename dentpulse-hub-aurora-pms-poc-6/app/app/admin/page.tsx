"use client";
import React, { useEffect, useState } from "react";

export default function AdminPage() {
  const [hipaaMode, setHipaaMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/admin/org");
      const data = await res.json();
      setHipaaMode(Boolean(data.hipaaMode));
      setLoading(false);
    })();
  }, []);

  async function save(val: boolean) {
    setSaving(true);
    const res = await fetch("/api/admin/org", { method: "PATCH", body: JSON.stringify({ hipaaMode: val }) });
    const data = await res.json();
    setHipaaMode(Boolean(data.hipaaMode));
    setSaving(false);
  }

  return (
    <div className="rounded-2xl bg-white border p-6 space-y-4">
      <h2 className="text-lg font-semibold">Admin</h2>
      {loading ? <div>Loading...</div> : (
        <div className="space-y-3">
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={hipaaMode}
              onChange={(e) => save(e.target.checked)}
              className="h-4 w-4"
              disabled={saving}
            />
            <span>Enable HIPAA Mode</span>
          </label>
          <p className="text-sm text-slate-600">
            HIPAA Mode masks PHI in charts and totals, discourages screenshots, and can be extended to require 2FA and longer session policies.
          </p>
          {saving && <div className="text-sm">Saving…</div>}
        </div>
      )}
    </div>
  );
}
