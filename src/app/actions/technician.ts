"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/access";
import { db } from "@/lib/db";
import { statusSchema } from "@/lib/validation";

export async function assignTechnician(formData: FormData) {
  await requireUser("ADMIN");
  const reportId = String(formData.get("reportId") ?? "");
  const technicianId = String(formData.get("technicianId") ?? "");
  if (!reportId) throw new Error("Missing report.");
  if (technicianId) {
    const technician = await db.user.findFirst({
      where: { id: technicianId, role: "TECHNICIAN" },
      select: { id: true },
    });
    if (!technician) throw new Error("Invalid technician.");
  }
  await db.faultReport.update({
    where: { id: reportId },
    data: { technicianId: technicianId || null },
  });
  revalidatePath("/technician");
  revalidatePath(`/technician/${reportId}`);
  revalidatePath(`/admin/reports/${reportId}`);
  redirect(`/admin/reports/${reportId}?assigned=1`);
}

export async function updateTechnicianJob(formData: FormData) {
  const user = await requireUser("TECHNICIAN");
  const parsed = statusSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success || parsed.data.status === "PENDING")
    throw new Error("Invalid repair update.");
  const { reportId, status, publicNote } = parsed.data;
  if (status === "RESOLVED" && (!publicNote || publicNote.length < 3))
    throw new Error("Enter a repair completion remark.");
  await db.$transaction(async (tx) => {
    const job = await tx.faultReport.findFirst({
      where: { id: reportId, technicianId: user.id },
    });
    if (!job) throw new Error("Job is not assigned to you.");
    if (!((job.status === "PENDING" && status === "IN_PROGRESS") ||
          ((job.status === "PENDING" || job.status === "IN_PROGRESS") && status === "RESOLVED")))
      throw new Error("This status change is unavailable.");
    const changed = await tx.faultReport.updateMany({
      where: { id: reportId, technicianId: user.id, status: job.status },
      data: { status },
    });
    if (!changed.count) throw new Error("Job changed. Please reload.");
    await tx.statusHistory.create({
      data: { reportId, fromStatus: job.status, toStatus: status, changedById: user.id, publicNote: publicNote || null },
    });
  });
  revalidatePath("/technician");
  revalidatePath(`/technician/${reportId}`);
  revalidatePath(`/admin/reports/${reportId}`);
  revalidatePath(`/reports/${reportId}`);
  revalidatePath("/admin");
  revalidatePath("/reports");
  redirect(`/technician/${reportId}?updated=1`);
}
