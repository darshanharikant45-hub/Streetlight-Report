"use server";
import { hash } from "bcryptjs";
import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";
import { db } from "@/lib/db";
import { registrationSchema } from "@/lib/validation";

export type ActionState = { error?: string; success?: string };
export async function registerAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = registrationSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success)
    return {
      error:
        parsed.error.issues[0]?.message ??
        "Please check the form and try again.",
    };
  const email = parsed.data.email.toLowerCase();
  if (await db.user.findUnique({ where: { email } }))
    return { error: "An account with that email already exists." };
  await db.user.create({
    data: {
      name: parsed.data.name,
      email,
      passwordHash: await hash(parsed.data.password, 12),
    },
  });
  await signIn("credentials", {
    email,
    password: parsed.data.password,
    redirectTo: "/reports",
  });
  return {};
}
export async function loginAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Enter your email and password." };
  const user = await db.user.findUnique({
    where: { email },
    select: { role: true },
  });
  if (formData.get("portal") === "technician" && user?.role !== "TECHNICIAN")
    return { error: "Those sign-in details don’t match a technician account." };
  const redirectTo = user?.role === "ADMIN" ? "/admin" : user?.role === "TECHNICIAN" ? "/technician" : "/reports";
  try {
    await signIn("credentials", { email, password, redirectTo });
  } catch (error) {
    if (error instanceof AuthError)
      return { error: "Those sign-in details don’t match an account." };
    throw error;
  }
  return {};
}
export async function logoutAction() {
  await signOut({ redirectTo: "/" });
}
