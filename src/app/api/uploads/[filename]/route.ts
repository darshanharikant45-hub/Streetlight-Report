import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { imageStorage } from "@/lib/storage";

const types: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ filename: string }> },
) {
  const session = await auth();
  if (!session?.user)
    return new NextResponse("Sign in required", { status: 401 });
  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: { role: true },
  });
  if (!user) return new NextResponse("Sign in required", { status: 401 });
  const { filename } = await params;
  if (!/^[0-9a-f-]{36}\.(jpg|png|webp)$/i.test(filename))
    return new NextResponse("Not found", { status: 404 });
  const upload = await db.imageUpload.findUnique({
    where: { filename },
    include: { report: { select: { reporterId: true, technicianId: true } } },
  });
  if (
    !upload?.report ||
    (user.role !== "ADMIN" && upload.report.reporterId !== session.user.id &&
      !(user.role === "TECHNICIAN" && upload.report.technicianId === session.user.id))
  )
    return new NextResponse("Not found", { status: 404 });
  try {
    const image = await imageStorage.read(filename);
    const body = new ArrayBuffer(image.byteLength);
    new Uint8Array(body).set(image);
    const extension = filename.split(".").pop() || "";
    return new NextResponse(body, {
      headers: {
        "Content-Type": types[extension],
        "Content-Length": String(image.length),
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
