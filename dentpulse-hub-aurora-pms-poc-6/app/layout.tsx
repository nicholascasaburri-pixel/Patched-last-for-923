import "./globals.css";
import React from "react";

export const metadata = { title: "DentPulse Hub Aurora — POC" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900">
        <div className="max-w-6xl mx-auto p-6 space-y-6">
          <header className="flex items-center justify-between">
            <h1 className="text-2xl font-semibold">DentPulse Hub Aurora — POC</h1>
            <nav className="flex gap-4 text-sm">
              <a href="/app">Dashboard</a>
              <a href="/app/schedule">Schedule</a>
              <a href="/app/patients">Patients</a>
              <a href="/app/billing">Billing</a>
              <a href="/app/reports">Reports</a>
              <a href="/app/admin">Admin</a>
            </nav>
          </header>
          {children}
        </div>
      </body>
    </html>
  );
}
