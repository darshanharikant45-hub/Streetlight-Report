import { logoutAction } from "@/app/actions/auth";
import Link from "next/link";
import { Plus, ClipboardList } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/access";
import { Brand } from "@/components/brand";
import { CitizenReportCard } from "@/components/citizen-report-card";
export default async function MyReportsPage() {
  const user = await requireUser("CITIZEN");
  const reports = await db.faultReport.findMany({
    where: { reporterId: user.id },
    orderBy: { createdAt: "desc" },
  });
  return (
    <>
      <header className="topbar">
        <div className="container nav-row">
          <Brand />
          <nav className="nav">
            <Link className="text-link" href="/reports/new">
              New report
            </Link>
            <form action={logoutAction}>
              <button className="btn btn-outline" type="submit">
                Sign out
              </button>
            </form>
          </nav>
        </div>
      </header>
      <header className="portal-header">
        <div className="container">
          <span className="eyebrow">YOUR CITYLIGHT ACCOUNT</span>
          <h1>My reports</h1>
          <p>
            Follow updates from the team on every streetlight fault you’ve
            reported.
          </p>
        </div>
      </header>
      <main className="page-content">
        <div className="container">
          <div className="toolbar">
            <div>
              <b style={{ color: "#143d53" }}>
                {reports.length} {reports.length === 1 ? "report" : "reports"}
              </b>
              <div className="form-help">
                Reports you’ve submitted to the city team
              </div>
            </div>
            <Link href="/reports/new" className="btn">
              <Plus size={16} /> Report a fault
            </Link>
          </div>
          {reports.length ? (
            <div className="report-list">
              {reports.map((r) => (
                <CitizenReportCard key={r.id} report={r} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <ClipboardList size={34} color="#8ba4aa" />
              <h3>No reports yet</h3>
              <p>
                When you report a streetlight fault, you’ll find its status and
                updates here.
              </p>
              <Link href="/reports/new" className="btn">
                Report your first fault
              </Link>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
