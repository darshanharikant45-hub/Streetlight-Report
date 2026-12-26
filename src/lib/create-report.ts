import { randomInt } from "node:crypto";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { reportSchema } from "@/lib/validation";

export class ReportInputError extends Error {}

export async function saveCitizenReport(userId: string, input: unknown) {
  const parsed = reportSchema.safeParse(input);
  if (!parsed.success) throw new ReportInputError("Check the description, photo and location.");
  const filename = parsed.data.photoPath.split("/").pop()!;
  const image = await db.imageUpload.findFirst({
    where: { filename, uploadedById: userId, reportId: null },
    select: { id: true },
  });
  if (!image) throw new ReportInputError("Please upload the photo again.");
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      return await db.$transaction(async (tx) => {
        const report = await tx.faultReport.create({
          data: {
            ...parsed.data,
            reporterId: userId,
            reference: `SL-${new Date().getFullYear()}-${String(randomInt(0, 1000000)).padStart(6, "0")}`,
            history: { create: {
              toStatus: "PENDING", changedById: userId,
              publicNote: "Your report was received and is awaiting review.",
            } },
          },
        });
        const claimed = await tx.imageUpload.updateMany({
          where: { id: image.id, uploadedById: userId, reportId: null },
          data: { reportId: report.id },
        });
        if (!claimed.count) throw new ReportInputError("Please upload the photo again.");
        return report;
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") continue;
      throw error;
    }
  }
  throw new Error("Could not allocate a report reference.");
}
