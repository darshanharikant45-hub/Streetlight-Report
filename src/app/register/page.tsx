import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { Brand } from "@/components/brand";
import { AuthForm } from "@/components/auth-form";
export default async function RegisterPage() {
  const session = await auth();
  if (session) redirect(session.user.role === "ADMIN" ? "/admin" : "/reports");
  return (
    <>
      <header className="topbar">
        <div className="container">
          <Brand />
        </div>
      </header>
      <main className="auth-wrap">
        <section className="auth-card">
          <h1>Create your account</h1>
          <p>
            Join CityLight to report a faulty streetlight and follow the repair
            progress.
          </p>
          <AuthForm mode="register" />
        </section>
      </main>
    </>
  );
}
