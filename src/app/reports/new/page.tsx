import { logoutAction } from "@/app/actions/auth";
import Link from "next/link";
import { requireUser } from "@/lib/access";
import { Brand } from "@/components/brand";
import { NewReportForm } from "@/components/new-report-form";
export default async function NewReportPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  await requireUser("CITIZEN");
  const query = await searchParams;
  return (
    <>
      <header className="topbar">
        <div className="container nav-row">
          <Brand />
          <Link className="text-link" href="/reports">
            Back to My reports
          </Link>
          <form action={logoutAction}>
            <button className="btn btn-outline" type="submit">
              Sign out
            </button>
          </form>
        </div>
      </header>
      <header className="portal-header">
        <div className="container">
          <span className="eyebrow">CITYLIGHT · NEW REPORT</span>
          <h1>Report a streetlight fault</h1>
          <p>
            Give us a few details so the right crew can find and fix the
            problem.
          </p>
        </div>
      </header>
      <main className="page-content">
        <div className="container" style={{ maxWidth: 760 }}>
          <section
            className="auth-card"
            style={{ width: "100%", padding: "26px" }}
          >
            {query.error && (
              <div className="form-error" role="alert">
                Please complete all required fields and check the location.
              </div>
            )}
            <NewReportForm />
          </section>
        </div>
      </main>
    </>
  );
}
