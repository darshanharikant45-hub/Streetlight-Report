import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { Brand } from "@/components/brand";
import { AuthForm } from "@/components/auth-form";
export default async function LoginPage() {
  const session = await auth();
  if (session) redirect(session.user.role === "ADMIN" ? "/admin" : session.user.role === "TECHNICIAN" ? "/technician" : "/reports");
  return (
    <>
      <header className="topbar">
        <div className="container">
          <Brand />
        </div>
      </header>
      <main className="auth-wrap">
        <section className="auth-card">
          <h1>Welcome back</h1>
          <p>
            Sign in to track your streetlight reports and updates from the city
            team.
          </p>
          <AuthForm mode="login" />
        </section>
      </main>
    </>
  );
}
