import { PrismaClient, ReportStatus, Role } from "@prisma/client";
import { hash } from "bcryptjs";
const db = new PrismaClient();
const now = Date.now();
const fixtures = [
  {
    ref: "SL-2026-004182",
    description:
      "Streetlight on the corner has been completely out for the past three evenings. The intersection gets very dark after sunset.",
    photoPath: "/demo/streetlight-1.svg",
    latitude: 40.7143,
    longitude: -74.0059,
    landmark: "Maple Avenue & 4th Street",
    status: ReportStatus.PENDING,
    age: 2,
  },
  {
    ref: "SL-2026-004177",
    description:
      "The light outside the east entrance keeps flickering on and off every few minutes.",
    photoPath: "/demo/streetlight-2.svg",
    latitude: 40.7191,
    longitude: -74.0114,
    landmark: "East entrance, Riverside Park",
    status: ReportStatus.IN_PROGRESS,
    age: 32,
  },
  {
    ref: "SL-2026-004163",
    description:
      "Lamp post is leaning toward the sidewalk and the cover is cracked. Please check that it is secure.",
    photoPath: "/demo/streetlight-3.svg",
    latitude: 40.7097,
    longitude: -74.0013,
    landmark: "Outside 28 Willow Lane",
    status: ReportStatus.IN_PROGRESS,
    age: 74,
  },
  {
    ref: "SL-2026-004129",
    description:
      "Streetlight has been out for about a week along a busy pedestrian path near the school.",
    photoPath: "/demo/streetlight-1.svg",
    latitude: 40.7224,
    longitude: -74.0085,
    landmark: "Lincoln School pedestrian crossing",
    status: ReportStatus.RESOLVED,
    age: 192,
  },
  {
    ref: "SL-2026-004112",
    description:
      "Light is very dim compared to the others on the block. It seems to turn off when it rains.",
    photoPath: "/demo/streetlight-2.svg",
    latitude: 40.7068,
    longitude: -74.0127,
    landmark: "Corner of Pine Street & 2nd",
    status: ReportStatus.RESOLVED,
    age: 320,
  },
  {
    ref: "SL-2026-004099",
    description:
      "There is a loose access panel near the base of the pole. The light itself is working.",
    photoPath: "/demo/streetlight-3.svg",
    latitude: 40.7162,
    longitude: -74.0019,
    landmark: "Cedar Plaza, north side",
    status: ReportStatus.PENDING,
    age: 18,
  },
  {
    ref: "SL-2026-004181",
    description:
      "The bulb flashes rapidly and makes a buzzing noise throughout the night.",
    photoPath: "/demo/streetlight-1.svg",
    latitude: 40.7105,
    longitude: -74.0092,
    landmark: "Near 14 Oak Street",
    status: ReportStatus.PENDING,
    age: 5,
  },
  {
    ref: "SL-2026-004151",
    description:
      "One of the two lights on the footbridge has stopped working, leaving the middle section dark.",
    photoPath: "/demo/streetlight-2.svg",
    latitude: 40.7207,
    longitude: -74.0048,
    landmark: "North footbridge over the canal",
    status: ReportStatus.IN_PROGRESS,
    age: 56,
  },
  {
    ref: "SL-2026-004105",
    description:
      "Streetlight pole was struck and has a visible dent, but the lamp remains on. Please inspect it.",
    photoPath: "/demo/streetlight-3.svg",
    latitude: 40.7041,
    longitude: -74.0066,
    landmark: "Outside 6 Market Square",
    status: ReportStatus.RESOLVED,
    age: 264,
  },
  {
    ref: "SL-2026-004188",
    description:
      "Light at the bus stop has gone out. Passengers wait here before sunrise and after dark.",
    photoPath: "/demo/streetlight-1.svg",
    latitude: 40.7251,
    longitude: -74.015,
    landmark: "Harbor Road bus stop",
    status: ReportStatus.PENDING,
    age: 1,
  },
];
async function main() {
  const adminEmail = (
    process.env.DEMO_ADMIN_EMAIL || "admin@city.gov"
  ).toLowerCase();
  const adminPassword = process.env.DEMO_ADMIN_PASSWORD || "CityLights!2026";
  const adminPasswordHash = await hash(adminPassword, 12);
  const admin = await db.user.upsert({
    where: { email: adminEmail },
    update: {
      role: Role.ADMIN,
      name: "Morgan Davis",
      passwordHash: adminPasswordHash,
    },
    create: {
      name: "Morgan Davis",
      email: adminEmail,
      passwordHash: adminPasswordHash,
      role: Role.ADMIN,
    },
  });
  const citizen = await db.user.upsert({
    where: { email: "jordan.lee@example.com" },
    update: { name: "Jordan Lee" },
    create: {
      name: "Jordan Lee",
      email: "jordan.lee@example.com",
      passwordHash: await hash("Neighborhood!26", 12),
      role: Role.CITIZEN,
    },
  });
  for (let i = 0; i < fixtures.length; i++) {
    const f = fixtures[i];
    const createdAt = new Date(now - f.age * 60_000);
    const report = await db.faultReport.upsert({
      where: { reference: f.ref },
      update: {},
      create: {
        reference: f.ref,
        reporterId: i % 3 === 0 ? citizen.id : admin.id,
        description: f.description,
        photoPath: f.photoPath,
        latitude: f.latitude,
        longitude: f.longitude,
        landmark: f.landmark,
        status: f.status,
        createdAt,
      },
    });
    const existing = await db.statusHistory.count({
      where: { reportId: report.id },
    });
    if (!existing) {
      await db.statusHistory.create({
        data: {
          reportId: report.id,
          toStatus: ReportStatus.PENDING,
          changedById: report.reporterId,
          publicNote: "Your report was received and is awaiting review.",
          createdAt,
        },
      });
      if (f.status !== ReportStatus.PENDING) {
        const started = new Date(
          createdAt.getTime() +
            Math.min(30 * 60_000, (now - createdAt.getTime()) * 0.22),
        );
        await db.statusHistory.create({
          data: {
            reportId: report.id,
            fromStatus: ReportStatus.PENDING,
            toStatus: ReportStatus.IN_PROGRESS,
            changedById: admin.id,
            publicNote:
              "A maintenance crew has been assigned to inspect this location.",
            createdAt: started,
          },
        });
      }
      if (f.status === ReportStatus.RESOLVED) {
        await db.statusHistory.create({
          data: {
            reportId: report.id,
            fromStatus: ReportStatus.IN_PROGRESS,
            toStatus: ReportStatus.RESOLVED,
            changedById: admin.id,
            publicNote:
              "The repair is complete. Thank you for helping improve neighborhood lighting.",
            createdAt: new Date(
              createdAt.getTime() +
                Math.min(90 * 60_000, (now - createdAt.getTime()) * 0.72),
            ),
          },
        });
      }
    }
  }
  const progress = await db.faultReport.findUnique({
    where: { reference: "SL-2026-004177" },
  });
  if (
    progress &&
    !(await db.internalRemark.count({ where: { reportId: progress.id } }))
  )
    await db.internalRemark.create({
      data: {
        reportId: progress.id,
        authorId: admin.id,
        body: "Crew 4 assigned. Confirm replacement driver is in stock before dispatch.",
      },
    });
}
main().finally(() => db.$disconnect());
