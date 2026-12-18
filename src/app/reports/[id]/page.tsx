import { logoutAction } from "@/app/actions/auth";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MapPin } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/access";
import { Brand } from "@/components/brand";
import { StatusBadge } from "@/components/citizen-report-card";
import { ToastNotice } from "@/components/toast-notice";
export default async function ReportDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ submitted?: string }>;
}) {
  const user = await requireUser("CITIZEN");
  const { id } = await params;
  const query = await searchParams;
  const report = await db.faultReport.findFirst({
    where: { id, reporterId: user.id },
    include: { history: { orderBy: { createdAt: "asc" } } },
  });
  if (!report) notFound();
  return (
    <>
      {query.submitted && (
        <ToastNotice message="Your report was submitted to the city team." />
      )}
      <header className="topbar">
        <div className="container nav-row">
          <Brand />
          <Link className="text-link" href="/reports">
            ← My reports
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
          <span className="eyebrow">REPORT {report.reference}</span>
          <h1>Streetlight report</h1>
          <p>
            Submitted{" "}
            {new Intl.DateTimeFormat("en", { dateStyle: "long" }).format(
              report.createdAt,
            )}
          </p>
        </div>
      </header>
      <main className="page-content">
        <div className="container" style={{ maxWidth: 900 }}>
          <section className="auth-card" style={{ width: "100%", padding: 24 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: 12,
                alignItems: "center",
                marginBottom: 18,
              }}
            >
              <h2 style={{ fontSize: 18, color: "#143d53", margin: 0 }}>
                Current status
              </h2>
              <StatusBadge status={report.status} />
            </div>
            <div className="timeline" aria-label="Report status timeline">
              <span className={`timeline-step active`} />
              <span
                className={`timeline-step ${report.status !== "PENDING" ? "active" : ""}`}
              />
              <span
                className={`timeline-step ${report.status === "RESOLVED" ? "active" : ""}`}
              />
            </div>
            <div
              className="timeline-labels"
              style={{ fontSize: 12, marginBottom: 24 }}
            >
              <span>Received</span>
              <span>In progress</span>
              <span>Resolved</span>
            </div>
            <div className="detail-content" style={{ padding: 0 }}>
              <Image
                className="detail-image"
                src={report.photoPath}
                alt="Photo of the reported streetlight fault"
                width={1200}
                height={800}
                unoptimized
              />
              <h2 style={{ marginTop: 20 }}>What you reported</h2>
              <p>{report.description}</p>
              <p>
                <MapPin size={15} style={{ verticalAlign: "-2px" }} />{" "}
                {report.landmark || "Selected location"} ·{" "}
                {report.latitude.toFixed(5)}, {report.longitude.toFixed(5)}
              </p>
              {report.notes && (
                <p>
                  <b>Your additional note:</b> {report.notes}
                </p>
              )}
              <h2 style={{ marginTop: 28 }}>Updates from the city team</h2>
              {report.history.map((item) => (
                <div className="history-item" key={item.id}>
                  <span className="history-dot" />
                  <div>
                    <b>
                      {item.toStatus === "PENDING"
                        ? "Report received"
                        : item.toStatus === "IN_PROGRESS"
                          ? "Work in progress"
                          : "Repair marked resolved"}
                    </b>
                    <span>
                      {new Intl.DateTimeFormat("en", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      }).format(item.createdAt)}
                      {item.publicNote ? ` · ${item.publicNote}` : ""}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
