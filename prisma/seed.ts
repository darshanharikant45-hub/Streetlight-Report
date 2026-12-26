import { PrismaClient, Role } from "@prisma/client";
import { hash } from "bcryptjs";

const db = new PrismaClient();

async function main() {
  const accounts = [
    { email: (process.env.DEMO_ADMIN_EMAIL || "admin@city.gov").toLowerCase(),
      name: "Morgan Davis", role: Role.ADMIN,
      password: process.env.DEMO_ADMIN_PASSWORD || "CityLights!2026" },
    { email: "tech@gmail.com", name: "Ajaykumar", role: Role.TECHNICIAN,
      password: process.env.DEMO_TECHNICIAN_PASSWORD || "tech@123" },
    { email: "jordan.lee@example.com", name: "Jordan Lee", role: Role.CITIZEN,
      password: "Neighborhood!26" },
  ];
  for (const account of accounts) {
    await db.user.upsert({
      where: { email: account.email },
      update: {},
      create: {
        email: account.email, name: account.name, role: account.role,
        passwordHash: await hash(account.password, 12),
      },
    });
  }
}

main().finally(() => db.$disconnect());
