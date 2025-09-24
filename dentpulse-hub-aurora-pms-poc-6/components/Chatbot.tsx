"use client";
import React, { useState } from "react";

export default function Chatbot() {
  const [messages, setMessages] = useState<{role: "user"|"assistant", content: string}[]>([
    { role: "assistant", content: "Hi! I'm the DentPulse assistant. How can I help with patients, schedule, or billing today?" }
  ]);
  const [input, setInput] = useState("");

  async function send() {
    if (!input.trim()) return;
    const userMsg = { role: "user" as const, content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    const res = await fetch("/api/chat", { method: "POST", body: JSON.stringify({ message: input }) });
    const data = await res.json();
    setMessages(prev => [...prev, { role: "assistant", content: data.reply }]);
  }

  return (
    <div className="rounded-2xl border p-4 space-y-3 max-w-2xl">
      <div className="text-sm p-3 rounded-xl bg-yellow-50 border">
        <strong>Important:</strong> This assistant is for practice management workflow guidance only and is <u>not a medical professional</u>. It does not provide medical or dental advice, diagnosis, or treatment.
      </div>
      <div className="h-64 overflow-y-auto border rounded-xl p-3 space-y-2 bg-white">
        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? "text-right" : "text-left"}>
            <span className={"inline-block px-3 py-2 rounded-xl " + (m.role === "user" ? "bg-blue-100" : "bg-gray-100")}>{m.content}</span>
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <input className="flex-1 border rounded-xl px-3 py-2" value={input} onChange={e=>setInput(e.target.value)} placeholder="Ask about schedule, patients, or billing..." />
        <button className="rounded-xl px-4 py-2 border" onClick={send}>Send</button>
      </div>
    </div>
  )
}
