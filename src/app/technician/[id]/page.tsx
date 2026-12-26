import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/access";
import { db } from "@/lib/db";
import { SiteHeader } from "@/components/site-header";
import { StatusBadge } from "@/components/citizen-report-card";
import { ReportMap } from "@/components/report-map";
import { updateTechnicianJob } from "@/app/actions/technician";
import { ToastNotice } from "@/components/toast-notice";

export default async function TechnicianJob({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ updated?: string }>;
}) {
  const user = await requireUser("TECHNICIAN");
  const { id } = await params;
  const query = await searchParams;
  const job = await db.faultReport.findFirst({
    where: { id, technicianId: user.id },
    include: { history: { orderBy: { createdAt: "desc" } } },
  });
  if (!job) notFound();
  return (
    <>
      <SiteHeader />
      <main className="container section">
        {query.updated && <ToastNotice message="Repair status updated." />}
        <Link className="table-link" href="/technician">Back to assigned repairs</Link>
        <div className="admin-title-row"><h1>{job.reference}</h1><StatusBadge status={job.status} /></div>
        <div className="admin-detail-grid">
          <section className="panel"><div className="detail-content">
            <Image className="detail-image" src={job.photoPath} alt="Reported streetlight fault" width={1200} height={800} unoptimized />
            <h2>Reported issue</h2><p>{job.description}</p>
            <p>{job.landmark} · {job.latitude}, {job.longitude}</p>
            {job.notes && <p>{job.notes}</p>}
            <ReportMap latitude={job.latitude} longitude={job.longitude} />
          </div></section>
          <aside className="panel"><div className="detail-content">
            <h2>Repair progress</h2>
            {job.status === "PENDING" && <form action={updateTechnicianJob}>
              <input type="hidden" name="reportId" value={job.id} />
              <input type="hidden" name="status" value="IN_PROGRESS" />
              <button className="btn btn-outline full" type="submit">Start repair</button>
            </form>}
            {job.status !== "RESOLVED" && <form action={updateTechnicianJob} style={{ marginTop: 16 }}>
              <input type="hidden" name="reportId" value={job.id} />
              <input type="hidden" name="status" value="RESOLVED" />
              <div className="field"><label htmlFor="publicNote">Fixed remark *</label>
                <textarea id="publicNote" name="publicNote" required minLength={3} maxLength={500}
                  placeholder="Describe the repair and confirm the light is working." />
                <span className="form-help">This remark will appear in the citizen’s report timeline.</span>
              </div>
              <button className="btn full" type="submit">Mark fixed and save remark</button>
            </form>}
            <h2>Status history</h2>
            {job.history.map(h => <div className="history-item" key={h.id}>
              <span className="history-dot" /><div><b>{h.toStatus.replace("_", " ")}</b><p>{h.publicNote}</p></div>
            </div>)}
          </div></aside>
        </div>
      </main>
    </>
  );
}
