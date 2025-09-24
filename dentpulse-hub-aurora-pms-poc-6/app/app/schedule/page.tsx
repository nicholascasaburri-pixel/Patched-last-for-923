"use client";
import React, { useEffect, useMemo, useState } from "react";

type Appt = {
  id: string;
  start: string;
  end: string;
  operatory: string;
  reason?: string | null;
  patient?: { firstName: string; lastName: string };
};

const OPS = ["Op 1", "Op 2", "Op 3"];

function timeSlots(day: Date) {
  const slots: Date[] = [];
  const s = new Date(day); s.setHours(9,0,0,0);
  const e = new Date(day); e.setHours(17,0,0,0);
  for (let t = s; t < e; t = new Date(t.getTime() + 30*60000)) slots.push(new Date(t));
  return slots;
}

function startOfWeek(d: Date) {
  const day = new Date(d);
  const dow = (day.getDay() + 6) % 7; // Monday=0
  day.setDate(day.getDate() - dow);
  day.setHours(0,0,0,0);
  return day;
}

function addDays(d: Date, n: number) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

export default function SchedulePage() {
  const [view, setView] = useState<"day"|"week">("day");
  const [day, setDay] = useState(() => new Date());
  const [appts, setAppts] = useState<Appt[]>([]);

  // Load appointments depending on view
  useEffect(() => {
    if (view === "day") {
      fetch(`/api/appointments?day=${day.toISOString()}`)
        .then(r=>r.json()).then(d=> setAppts(d.appointments || []));
    } else {
      const start = startOfWeek(day);
      const end = addDays(start, 7);
      fetch(`/api/appointments?start=${start.toISOString()}&end=${end.toISOString()}`)
        .then(r=>r.json()).then(d=> setAppts(d.appointments || []));
    }
  }, [view, day]);

  const slots = useMemo(() => timeSlots(day), [day]);
  const weekDays = useMemo(() => {
    const s = startOfWeek(day);
    return Array.from({length:7}, (_,i)=> addDays(s, i));
  }, [day]);

  function onDrop(e: React.DragEvent<HTMLDivElement>, op: string, slot: Date) {
    e.preventDefault();
    const id = e.dataTransfer.getData("text/plain");
    setAppts(prev => prev.map(a => a.id === id ? ({ ...a, operatory: op, start: slot.toISOString(), end: new Date(slot.getTime()+30*60000).toISOString() }) : a));
    // TODO: Persist with PATCH in a real app
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="inline-flex rounded-xl border overflow-hidden">
          <button onClick={()=>setView("day")} className={`px-3 py-1 ${view==="day"?"bg-slate-200":""}`}>Day</button>
          <button onClick={()=>setView("week")} className={`px-3 py-1 ${view==="week"?"bg-slate-200":""}`}>Week</button>
        </div>
        <input type="date"
          value={new Date(day.getTime()-day.getTimezoneOffset()*60000).toISOString().slice(0,10)}
          onChange={(e)=> setDay(new Date(e.target.value))}
          className="border rounded-xl px-3 py-1"
        />
        <span className="text-sm text-slate-500">Drag appointments between ops and slots (Day view). Week view is a compact overview.</span>
      </div>

      {view === "day" ? (
        <div className="grid grid-cols-4 gap-4">
          <div></div>
          {OPS.map(op => <div key={op} className="text-center font-medium">{op}</div>)}
          {slots.map(slot => (
            <React.Fragment key={slot.toISOString()}>
              <div className="text-sm text-right pr-2">{slot.toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"})}</div>
              {OPS.map(op => (
                <div
                  key={op+slot.toISOString()}
                  className="border rounded-lg h-16 bg-white"
                  onDragOver={(e)=>e.preventDefault()}
                  onDrop={(e)=>onDrop(e, op, slot)}
                >
                  {appts.filter(a => a.operatory===op && new Date(a.start).getTime()===slot.getTime()).map(a => (
                    <div
                      key={a.id}
                      draggable
                      onDragStart={(e)=> e.dataTransfer.setData("text/plain", a.id)}
                      className="m-1 px-2 py-1 rounded-md bg-blue-100 text-xs h-[calc(100%-0.5rem)] overflow-hidden"
                      title={a.reason || ""}
                    >
                      {(a.patient?.firstName || "Pt")} {a.patient?.lastName || ""}
                    </div>
                  ))}
                </div>
              ))}
            </React.Fragment>
          ))}
        </div>
      ) : (
        // Mini Week Grid
        <div className="rounded-2xl bg-white border">
          <div className="grid grid-cols-7 border-b text-sm">
            {weekDays.map(d => (
              <div key={d.toDateString()} className="p-2 font-medium text-center">
                {d.toLocaleDateString(undefined, { weekday: "short" })}
                <div className="text-xs text-slate-500">{d.getMonth()+1}/{d.getDate()}</div>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {weekDays.map(d => {
              const dayStart = new Date(d); dayStart.setHours(0,0,0,0);
              const dayEnd = new Date(d); dayEnd.setHours(23,59,59,999);
              const dayAppts = appts.filter(a => {
                const s = new Date(a.start);
                return s >= dayStart && s <= dayEnd;
              });
              // group by operatory
              const byOp: Record<string, Appt[]> = {};
              for (const a of dayAppts) {
                byOp[a.operatory] = byOp[a.operatory] || [];
                byOp[a.operatory].push(a);
              }
              return (
                <div key={d.toISOString()} className="border min-h-[220px] p-2 space-y-2">
                  {OPS.map(op => (
                    <div key={op}>
                      <div className="text-[10px] uppercase text-slate-400">{op}</div>
                      <div className="space-y-1">
                        {(byOp[op]||[]).sort((a,b)=> new Date(a.start).getTime()-new Date(b.start).getTime()).map(a => (
                          <div key={a.id} className="px-2 py-1 rounded-md bg-blue-50 text-[11px]">
                            {new Date(a.start).toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"})}
                            {" — "}{(a.patient?.lastName || "Pt")}
                          </div>
                        ))}
                        {(byOp[op]||[]).length===0 && <div className="text-[11px] text-slate-300">—</div>}
                      </div>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
