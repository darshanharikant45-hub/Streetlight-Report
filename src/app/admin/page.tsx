import Link from "next/link";
import {
  ClipboardList,
  Clock3,
  CircleCheck,
  Wrench,
  ArrowRight,
} from "lucide-react";
import { db } from "@/lib/db";
import { AdminShell } from "@/components/admin-shell";
import { StatusBadge } from "@/components/citizen-report-card";
const statuses = ["PENDING", "IN_PROGRESS", "RESOLVED"] as const;
export default async function AdminDashboard() {
  const [total, ...counts] = await Promise.all([
    db.faultReport.count(),
    ...statuses.map((status) => db.faultReport.count({ where: { status } })),
  ]);
  const recent = await db.faultReport.findMany({
    take: 6,
    orderBy: { createdAt: "desc" },
    include: { reporter: true },
  });
  const metrics = [
    {
      name: "Total reports",
      value: total,
      icon: ClipboardList,
      note: "All reports received",
    },
    {
      name: "Pending",
      value: counts[0],
      icon: Clock3,
      note: "Awaiting review",
    },
    {
      name: "In progress",
      value: counts[1],
      icon: Wrench,
      note: "Assigned to a crew",
    },
    {
      name: "Resolved",
      value: counts[2],
      icon: CircleCheck,
      note: "Repair completed",
    },
  ];
  return (
    <AdminShell active="dashboard">
      <div className="admin-title-row">
        <div>
          <h1>Operations overview</h1>
          <p>Review new reports and keep streetlight repairs moving.</p>
        </div>
        <Link className="btn" href="/admin/reports">
          All reports <ArrowRight size={15} />
        </Link>
      </div>
      <div className="metrics">
        {metrics.map((m) => (
          <article className="metric" key={m.name}>
            <div className="metric-label">
              <m.icon size={15} color="#0c776f" />
              {m.name}
            </div>
            <div className="metric-value">{m.value}</div>
            <div className="metric-note">{m.note}</div>
          </article>
        ))}
      </div>
      <section className="panel">
        <div className="panel-head">
          <h2>Recently submitted</h2>
          <Link className="table-link" href="/admin/reports">
            View all reports →
          </Link>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Report</th>
                <th>Reporter</th>
                <th>Submitted</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {recent.map((r) => (
                <tr key={r.id}>
                  <td>
                    <Link
                      className="report-ref"
                      href={`/admin/reports/${r.id}`}
                    >
                      {r.reference}
                    </Link>
                    <div className="report-sub">
                      {r.description.slice(0, 52)}
                      {r.description.length > 52 ? "…" : ""}
                    </div>
                  </td>
                  <td>
                    {r.reporter.name}
                    <div className="report-sub">{r.reporter.email}</div>
                  </td>
                  <td>
                    {new Intl.DateTimeFormat("en", {
                      dateStyle: "medium",
                    }).format(r.createdAt)}
                  </td>
                  <td>
                    <StatusBadge status={r.status} />
                  </td>
                  <td>
                    <Link
                      className="table-link"
                      href={`/admin/reports/${r.id}`}
                    >
                      Review
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {recent.length === 0 && (
            <div className="empty-state">
              <h3>No reports to review</h3>
              <p>New citizen reports will appear here.</p>
            </div>
          )}
        </div>
      </section>
    </AdminShell>
  );
}
