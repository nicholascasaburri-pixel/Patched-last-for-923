import Chatbot from "@/components/Chatbot";

export default function Home() {
  return (
    <main className="space-y-6">
      <p className="text-sm opacity-70">POC dashboard snapshot (fake data)</p>
      <div className="grid md:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white border p-4">Today's patients: 6 (demo)</div>
        <div className="rounded-2xl bg-white border p-4">AR summary: $12,340 (demo)</div>
      </div>
      <Chatbot />
    </main>
  );
}
