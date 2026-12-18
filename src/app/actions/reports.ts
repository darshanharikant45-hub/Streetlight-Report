"use server";
import { randomInt } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { reportSchema, statusSchema } from "@/lib/validation";
import { requireUser } from "@/lib/access";

export async function createReport(formData: FormData) {
  const user = await requireUser("CITIZEN");
  const parsed = reportSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) redirect("/reports/new?error=details");
  const filename = parsed.data.photoPath.split("/").pop()!;
  const image = await db.imageUpload.findUnique({ where: { filename } });
  if (!image || image.uploadedById !== user.id || image.reportId)
    redirect("/reports/new?error=photo");
  const ref = `SL-${new Date().getFullYear()}-${String(randomInt(0, 1000000)).padStart(6, "0")}`;
  let report;
  try {
    report = await db.$transaction(async (tx) => {
      const created = await tx.faultReport.create({
        data: {
          ...parsed.data,
          reporterId: user.id,
          reference: ref,
          history: {
            create: {
              toStatus: "PENDING",
              changedById: user.id,
              publicNote: "Your report was received and is awaiting review.",
            },
          },
        },
      });
      const claimed = await tx.imageUpload.updateMany({
        where: { id: image.id, uploadedById: user.id, reportId: null },
        data: { reportId: created.id },
      });
      if (!claimed.count) throw new Error("PHOTO_ALREADY_CLAIMED");
      return created;
    });
  } catch (error) {
    if (error instanceof Error && error.message === "PHOTO_ALREADY_CLAIMED")
      redirect("/reports/new?error=photo");
    throw error;
  }
  revalidatePath("/reports");
  redirect(`/reports/${report.id}?submitted=1`);
}

export async function updateReportStatus(formData: FormData) {
  const user = await requireUser("ADMIN");
  const parsed = statusSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) throw new Error("Invalid report status update.");
  await db.$transaction(async (tx) => {
    const report = await tx.faultReport.findUniqueOrThrow({
      where: { id: parsed.data.reportId },
    });
    await tx.faultReport.update({
      where: { id: report.id },
      data: { status: parsed.data.status },
    });
    await tx.statusHistory.create({
      data: {
        reportId: report.id,
        fromStatus: report.status,
        toStatus: parsed.data.status,
        changedById: user.id,
        publicNote: parsed.data.publicNote || null,
      },
    });
  });
  revalidatePath("/admin");
  revalidatePath(`/admin/reports/${parsed.data.reportId}`);
  revalidatePath("/reports");
  redirect(`/admin/reports/${parsed.data.reportId}?updated=1`);
}

export async function addInternalRemark(formData: FormData) {
  const user = await requireUser("ADMIN");
  const reportId = String(formData.get("reportId") ?? "");
  const body = String(formData.get("body") ?? "").trim();
  if (!reportId || body.length < 3 || body.length > 1500)
    throw new Error("Enter an internal note between 3 and 1,500 characters.");
  await db.internalRemark.create({
    data: { reportId, authorId: user.id, body },
  });
  revalidatePath(`/admin/reports/${reportId}`);
  redirect(`/admin/reports/${reportId}?remark=1`);
}
