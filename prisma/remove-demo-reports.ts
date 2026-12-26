import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();
// Match the original fixture references and bundled demo images.
const fixtures = [
  ["SL-2026-004182", "/demo/streetlight-1.svg"],
  ["SL-2026-004177", "/demo/streetlight-2.svg"],
  ["SL-2026-004163", "/demo/streetlight-3.svg"],
  ["SL-2026-004129", "/demo/streetlight-1.svg"],
  ["SL-2026-004112", "/demo/streetlight-2.svg"],
  ["SL-2026-004099", "/demo/streetlight-3.svg"],
  ["SL-2026-004181", "/demo/streetlight-1.svg"],
  ["SL-2026-004151", "/demo/streetlight-2.svg"],
  ["SL-2026-004105", "/demo/streetlight-3.svg"],
  ["SL-2026-004188", "/demo/streetlight-1.svg"],
];
async function main() {
  const result = await db.faultReport.deleteMany({
    where: { OR: fixtures.map(([reference, photoPath]) => ({ reference, photoPath })) },
  });
  console.log(`Removed ${result.count} bundled demo reports.`);
}
main().finally(() => db.$disconnect());
