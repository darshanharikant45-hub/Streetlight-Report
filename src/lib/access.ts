import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/lib/db";

export async function requireUser(role?: "CITIZEN" | "ADMIN" | "TECHNICIAN") {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, name: true, email: true, role: true },
  });
  if (!user) redirect("/login");
  if (role && user.role !== role)
    redirect(user.role === "ADMIN" ? "/admin" : user.role === "TECHNICIAN" ? "/technician" : "/reports");
  return user;
}
