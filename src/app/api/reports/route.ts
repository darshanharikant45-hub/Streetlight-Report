import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { ReportInputError, saveCitizenReport } from "@/lib/create-report";
import { revalidatePath } from "next/cache";

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin)
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  const session = await auth();
  const user = session?.user?.id ? await db.user.findUnique({
    where: { id: session.user.id }, select: { id: true, role: true },
  }) : null;
  if (!user || user.role !== "CITIZEN")
    return NextResponse.json({ error: "Sign in as a citizen to report a fault." }, { status: 401 });
  try {
    const report = await saveCitizenReport(user.id, await request.json());
    revalidatePath("/reports");
    revalidatePath("/admin");
    revalidatePath("/admin/reports");
    return NextResponse.json({ id: report.id }, { status: 201 });
  } catch (error) {
    if (error instanceof ReportInputError)
      return NextResponse.json({ error: error.message }, { status: 400 });
    if (error instanceof SyntaxError)
      return NextResponse.json({ error: "Invalid report data." }, { status: 400 });
    console.error("Report submission failed", error);
    return NextResponse.json({ error: "Could not save the report. Please try again." }, { status: 500 });
  }
}
