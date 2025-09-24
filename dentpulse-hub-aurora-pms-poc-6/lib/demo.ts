export function isDemo() {
  return process.env.DEMO_MODE === "true" || !process.env.DATABASE_URL;
}

// Tiny helpers to synthesize consistent mock data per day
function seedRand(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

export function demoPatients(q: string = "") {
  const pts = Array.from({length: 12}).map((_,i)=> ({
    id: `pt_${i+1}`,
    firstName: ["Alex","Sam","Riley","Jordan","Taylor","Casey","Morgan","Jamie","Devin","Chris","Avery","Sky"][i],
    lastName: ["Lee","Patel","Gomez","Nguyen","Chen","Brown","Garcia","Davis","Martin","Young","King","Hill"][i],
    email: null,
    phones: [],
    updatedAt: new Date().toISOString()
  }));
  if (!q) return pts;
  const needle = q.toLowerCase();
  return pts.filter(p => (`${p.firstName} ${p.lastName}`).toLowerCase().includes(needle));
}

export function demoAppointmentsRange(startISO?: string, endISO?: string) {
  const start = startISO ? new Date(startISO) : new Date();
  const seed = Number(new Date(start.toDateString())) || 42;
  const rand = seedRand(seed);
  const ops = ["Op 1","Op 2","Op 3"];
  const patients = demoPatients();
  const appts = [];
  const days = endISO ? Math.max(1, Math.ceil((new Date(endISO).getTime() - start.getTime())/(24*3600*1000))) : 1;
  for (let d=0; d<days; d++) {
    for (let i=0; i<6; i++) {
      const hour = 9 + Math.floor(rand()*8);
      const minute = [0,30][Math.floor(rand()*2)];
      const t = new Date(start); t.setDate(t.getDate()+d); t.setHours(hour, minute, 0, 0);
      const p = patients[Math.floor(rand()*patients.length)];
      appts.push({
        id: `appt_${d}_${i}`,
        patient: { firstName: p.firstName, lastName: p.lastName },
        provider: { name: "Dr. Demo" },
        operatory: ops[Math.floor(rand()*ops.length)],
        start: t.toISOString(),
        end: new Date(t.getTime()+30*60000).toISOString(),
        reason: ["Cleaning","Checkup","Filling","Consult"][Math.floor(rand()*4)]
      });
    }
  }
  return appts;
}

export function demoInvoices() {
  const invoices = [];
  const pts = demoPatients();
  const now = new Date();
  for (let i=0;i<6;i++) {
    const date = new Date(now); date.setDate(now.getDate() - i*17);
    const items = [
      { fee: "110.00" },
      { fee: (80 + (i*10)).toFixed(2) }
    ];
    const paidAmt = i % 2 === 0 ? 100 : 0;
    const payments = paidAmt ? [{ amount: String(paidAmt) }] : [];
    invoices.push({ id: `inv_${i+1}`, date: date.toISOString(), items, payments, patientId: pts[i]?.id || "pt_1" });
  }
  return invoices;
}

export function demoProductionCollections() {
  const invoices = demoInvoices();
  let prod = 0, coll = 0;
  for (const inv of invoices) {
    for (const it of inv.items) prod += Number(it.fee);
    for (const p of inv.payments) coll += Number(p.amount);
  }
  return { production: prod, collections: coll };
}
