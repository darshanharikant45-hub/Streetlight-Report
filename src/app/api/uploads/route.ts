import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { imageStorage } from "@/lib/storage";

const allowed = new Map([
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
]);
export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin)
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  const session = await auth();
  const user = session?.user
    ? await db.user.findUnique({
        where: { id: session.user.id },
        select: { role: true },
      })
    : null;
  if (!user || user.role !== "CITIZEN")
    return NextResponse.json(
      { error: "A citizen account is required to upload a report photo." },
      { status: 403 },
    );
  const data = await request.formData();
  const file = data.get("photo");
  if (!(file instanceof File))
    return NextResponse.json(
      { error: "Choose a photo to upload." },
      { status: 400 },
    );
  const extension = allowed.get(file.type);
  if (!extension)
    return NextResponse.json(
      { error: "Upload a JPG, PNG, or WebP image." },
      { status: 400 },
    );
  if (file.size > 5 * 1024 * 1024)
    return NextResponse.json(
      { error: "Your image must be 5 MB or smaller." },
      { status: 400 },
    );
  const bytes = Buffer.from(await file.arrayBuffer());
  const validSignature =
    extension === ".jpg"
      ? bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
      : extension === ".png"
        ? bytes
            .subarray(0, 8)
            .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
        : bytes.subarray(0, 4).toString() === "RIFF" &&
          bytes.subarray(8, 12).toString() === "WEBP";
  if (bytes.length < 16 || !validSignature)
    return NextResponse.json(
      { error: "This image file appears to be invalid." },
      { status: 400 },
    );
  const filename = `${randomUUID()}${extension}`;
  await imageStorage.save(filename, bytes);
  await db.imageUpload.create({
    data: { filename, uploadedById: session!.user.id },
  });
  return NextResponse.json({ path: `/api/uploads/${filename}` });
}
