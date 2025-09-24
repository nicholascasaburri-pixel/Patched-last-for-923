import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  // Basic roles/users for demo
  const owner = await prisma.user.upsert({
    where: { email: "owner@example.com" },
    update: {},
    create: { name: "Owner One", email: "owner@example.com", role: "OWNER" },
  });

  // Minimal CDT subset
  const codes = [
    { code: "D0120", description: "Periodic oral evaluation", defaultFee: 65.00 },
    { code: "D0150", description: "Comprehensive oral evaluation", defaultFee: 95.00 },
    { code: "D1110", description: "Prophylaxis - adult", defaultFee: 110.00 },
    { code: "D2391", description: "Resin-based composite - one surface, posterior", defaultFee: 180.00 },
  ];
  for (const c of codes) {
    await prisma.procedureCode.upsert({
      where: { code: c.code },
      update: { description: c.description, defaultFee: c.defaultFee },
      create: { code: c.code, description: c.description, defaultFee: c.defaultFee },
    });
  }

  await prisma.orgSetting.upsert({
    where: { id: "singleton" },
    update: { hipaaMode: false },
    create: { id: "singleton", hipaaMode: false },
  });

  console.log("Seed done.");
}

main().finally(async () => prisma.$disconnect());
