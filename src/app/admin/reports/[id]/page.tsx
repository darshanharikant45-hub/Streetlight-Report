import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin, ShieldAlert } from "lucide-react";
import { db } from "@/lib/db";
import { AdminShell } from "@/components/admin-shell";
import { StatusBadge } from "@/components/citizen-report-card";
import { ReportMap } from "@/components/report-map";
import { addInternalRemark, updateReportStatus } from "@/app/actions/reports";
import { ToastNotice } from "@/components/toast-notice";
import { assignTechnician } from "@/app/actions/technician";
import { requireUser } from "@/lib/access";
export default async function AdminReportDetail({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ updated?: string; remark?: string; assigned?: string }>;
}) {
  await requireUser("ADMIN");
  const { id } = await params;
  const query = await searchParams;
  const report = await db.faultReport.findUnique({
    where: { id },
    include: {
      reporter: true,
      history: { include: { changedBy: true }, orderBy: { createdAt: "desc" } },
      remarks: { include: { author: true }, orderBy: { createdAt: "desc" } },
    },
  });
  if (!report) notFound();
  const technicians = await db.user.findMany({
    where: { role: "TECHNICIAN" },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });
  return (
    <AdminShell active="reports">
      {query.updated && <ToastNotice message="Report status updated." />}
      {query.assigned && <ToastNotice message="Technician assignment saved." />}
      {query.remark && <ToastNotice message="Internal remark added." />}
      <div className="admin-title-row">
        <div>
          <Link className="table-link" href="/admin/reports">
            <ArrowLeft size={14} style={{ verticalAlign: "-2px" }} /> All
            reports
          </Link>
          <h1 style={{ marginTop: 10 }}>{report.reference}</h1>
          <p>
            Submitted{" "}
            {new Intl.DateTimeFormat("en", {
              dateStyle: "long",
              timeStyle: "short",
            }).format(report.createdAt)}
          </p>
        </div>
        <StatusBadge status={report.status} />
      </div>
      <div className="admin-detail-grid">
        <div style={{ display: "grid", gap: 16, alignContent: "start" }}>
          <section className="panel">
            <div className="detail-content">
              <Image
                className="detail-image"
                src={report.photoPath}
                alt={`Citizen photo for ${report.reference}`}
                width={1200}
                height={800}
                unoptimized
              />
              <h2 style={{ marginTop: 18 }}>Reported issue</h2>
              <p>{report.description}</p>
              <p>
                <MapPin size={14} style={{ verticalAlign: "-2px" }} />{" "}
                {report.landmark || "No landmark provided"} ·{" "}
                {report.latitude.toFixed(5)}, {report.longitude.toFixed(5)}
              </p>
              {report.notes && (
                <p>
                  <b>Additional details:</b> {report.notes}
                </p>
              )}
            </div>
          </section>
          <section className="panel">
            <div className="panel-head">
              <h2>Reported location</h2>
            </div>
            <div style={{ padding: 14 }}>
              <ReportMap
                latitude={report.latitude}
                longitude={report.longitude}
              />
            </div>
          </section>
          <section className="panel">
            <div className="panel-head">
              <h2>Status history</h2>
            </div>
            <div className="detail-content">
              {report.history.map((h) => (
                <div className="history-item" key={h.id}>
                  <span className="history-dot" />
                  <div>
                    <b>
                      {h.toStatus
                        .replace("_", " ")
                        .toLowerCase()
                        .replace(/^./, (x) => x.toUpperCase())}
                    </b>
                    <span>
                      {h.changedBy.name} ·{" "}
                      {new Intl.DateTimeFormat("en", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      }).format(h.createdAt)}
                      {h.publicNote ? ` · ${h.publicNote}` : ""}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
        <aside style={{ display: "grid", gap: 16, alignContent: "start" }}>
          <section className="panel">
            <div className="panel-head"><h2>Assign technician</h2></div>
            <div className="detail-content">
              <form action={assignTechnician}>
                <input type="hidden" name="reportId" value={report.id} />
                <div className="field">
                  <label htmlFor="technicianId">Technician</label>
                  <select id="technicianId" name="technicianId" defaultValue={report.technicianId ?? ""}>
                    <option value="">Unassigned</option>
                    {technicians.map((tech) => <option key={tech.id} value={tech.id}>{tech.name}</option>)}
                  </select>
                </div>
                <button className="btn full">Save assignment</button>
              </form>
            </div>
          </section>
          <section className="panel">
            <div className="panel-head">
              <h2>Reporter details</h2>
            </div>
            <div className="detail-content">
              <b style={{ color: "#143d53", fontSize: 14 }}>
                {report.reporter.name}
              </b>
              <p style={{ margin: "6px 0" }}>{report.reporter.email}</p>
              <span className="form-help">
                Citizen account since{" "}
                {new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(
                  report.reporter.createdAt,
                )}
              </span>
            </div>
          </section>
          <section className="panel">
            <div className="panel-head">
              <h2>Update report</h2>
            </div>
            <div className="detail-content">
              <form action={updateReportStatus}>
                <input type="hidden" name="reportId" value={report.id} />
                <div className="field">
                  <label htmlFor="status">New status</label>
                  <select
                    id="status"
                    name="status"
                    defaultValue={report.status}
                  >
                    <option value="PENDING">Pending</option>
                    <option value="IN_PROGRESS">In progress</option>
                    <option value="RESOLVED">Resolved</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="publicNote">
                    Update for the citizen{" "}
                    <span className="form-help">(optional)</span>
                  </label>
                  <textarea
                    id="publicNote"
                    name="publicNote"
                    maxLength={500}
                    placeholder="A short progress note the reporter will see"
                    style={{ minHeight: 80 }}
                  />
                </div>
                <button className="btn full">Save status update</button>
              </form>
            </div>
          </section>
          <section className="panel">
            <div className="panel-head">
              <h2>
                <ShieldAlert size={15} style={{ verticalAlign: "-3px" }} />{" "}
                Internal remarks
              </h2>
            </div>
            <div className="detail-content">
              <p style={{ marginTop: 0, fontSize: 12 }}>
                Only municipal staff can see these notes.
              </p>
              <form action={addInternalRemark}>
                <input type="hidden" name="reportId" value={report.id} />
                <div className="field">
                  <label htmlFor="body">Add a staff note</label>
                  <textarea
                    id="body"
                    name="body"
                    required
                    minLength={3}
                    maxLength={1500}
                    placeholder="Crew assignment, parts needed, access coordination…"
                    style={{ minHeight: 85 }}
                  />
                </div>
                <button className="btn btn-dark full">
                  Add internal remark
                </button>
              </form>
              <div style={{ marginTop: 17 }}>
                {report.remarks.map((r) => (
                  <div className="history-item" key={r.id}>
                    <span
                      className="history-dot"
                      style={{ background: "#aa7b24" }}
                    />
                    <div>
                      <b>{r.author.name}</b>
                      <span>
                        {new Intl.DateTimeFormat("en", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        }).format(r.createdAt)}
                      </span>
                      <p
                        style={{
                          fontSize: 12,
                          margin: "5px 0",
                          color: "#526873",
                        }}
                      >
                        {r.body}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </aside>
      </div>
    </AdminShell>
  );
}
