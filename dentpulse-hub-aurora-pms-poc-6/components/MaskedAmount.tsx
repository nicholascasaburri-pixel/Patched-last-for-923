"use client";
import React from "react";

export default function MaskedAmount({ amount, masked }: { amount: number; masked: boolean }) {
  const fmt = new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format;
  if (masked) {
    // Show obfuscated value while preserving rough magnitude
    const rounded = Math.round(amount / 100) * 100;
    return <span title="Hidden in HIPAA Mode">{fmt(rounded)}*</span>;
  }
  return <span>{fmt(amount)}</span>;
}
