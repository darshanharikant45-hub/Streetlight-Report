import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/auth";
import { Brand } from "@/components/brand";
import { AuthForm } from "@/components/auth-form";

export default async function TechnicianLogin() {
  const session = await auth();
  if (session?.user.role === "TECHNICIAN") redirect("/technician");
  return (
    <>
      <header className="topbar"><div className="container"><Brand /></div></header>
      <main className="auth-wrap">
        <section className="auth-card">
          <h1>Technician sign in</h1>
          <p>Access your assigned streetlight repairs and update their progress.</p>
          <AuthForm mode="technician" />
          <p><Link className="text-link" href="/login">Other account sign in</Link></p>
        </section>
      </main>
    </>
  );
}
