import Link from "next/link";
import { requireUser } from "@/lib/access";
import { db } from "@/lib/db";
import { SiteHeader } from "@/components/site-header";
import { StatusBadge } from "@/components/citizen-report-card";

export default async function TechnicianDashboard() {
  const user = await requireUser("TECHNICIAN");
  const jobs = await db.faultReport.findMany({
    where: { technicianId: user.id },
    orderBy: { createdAt: "desc" },
  });
  return (
    <>
      <SiteHeader />
      <main className="container section">
        <div className="section-heading">
          <span className="eyebrow">Technician workspace</span>
          <h1>Assigned repairs</h1>
          <p>Welcome, {user.name}. Review your jobs and update repair progress.</p>
        </div>
        <div className="cards">
          {(["PENDING", "IN_PROGRESS", "RESOLVED"] as const).map(status => (
            <article className="card" key={status}>
              <StatusBadge status={status} />
              <h2>{jobs.filter(job => job.status === status).length}</h2>
            </article>
          ))}
        </div>
        <section className="panel" style={{ marginTop: 24 }}>
          <div className="panel-head"><h2>Your jobs</h2></div>
          <div className="detail-content">
            {jobs.length === 0 && <p>No repairs have been assigned to you yet.</p>}
            {jobs.map(job => (
              <div className="history-item" key={job.id}>
                <div>
                  <Link className="table-link" href={`/technician/${job.id}`}>{job.reference}</Link>
                  <p>{job.landmark || job.description}</p>
                </div>
                <StatusBadge status={job.status} />
              </div>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
