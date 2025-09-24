import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { message } = await req.json();
  // POC mock: no external calls. Very simple echo with safety note embedded client-side.
  const reply = message?.toLowerCase().includes("appointment")
    ? "You can book an appointment via /app/schedule. Need me to draft a reminder?"
    : "I'm a POC assistant. Ask about patients, schedule, or billing to see sample flows.";
  return NextResponse.json({ reply });
}
