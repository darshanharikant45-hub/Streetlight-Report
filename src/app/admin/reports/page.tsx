import Link from "next/link";
import { db } from "@/lib/db";
import { AdminShell } from "@/components/admin-shell";
import { StatusBadge } from "@/components/citizen-report-card";
const pageSize = 10;
export default async function AdminReportsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    status?: string;
    sort?: string;
    page?: string;
  }>;
}) {
  const p = await searchParams;
  const page = Math.max(1, Number(p.page) || 1);
  const status = ["PENDING", "IN_PROGRESS", "RESOLVED"].includes(p.status || "")
    ? (p.status as "PENDING" | "IN_PROGRESS" | "RESOLVED")
    : undefined;
  const where = {
    ...(status ? { status } : {}),
    ...(p.q
      ? {
          OR: [
            { reference: { contains: p.q, mode: "insensitive" as const } },
            { description: { contains: p.q, mode: "insensitive" as const } },
            { landmark: { contains: p.q, mode: "insensitive" as const } },
            {
              reporter: {
                name: { contains: p.q, mode: "insensitive" as const },
              },
            },
          ],
        }
      : {}),
  };
  const [reports, total] = await Promise.all([
    db.faultReport.findMany({
      where,
      orderBy: { createdAt: p.sort === "oldest" ? "asc" : "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { reporter: true },
    }),
    db.faultReport.count({ where }),
  ]);
  const pages = Math.max(1, Math.ceil(total / pageSize));
  return (
    <AdminShell active="reports">
      <div className="admin-title-row">
        <div>
          <h1>All reports</h1>
          <p>Search and manage streetlight faults reported across the city.</p>
        </div>
        <span className="badge status-in_progress">{total} total</span>
      </div>
      <section className="panel">
        <div className="filters">
          <form method="get" style={{ display: "contents" }}>
            <input
              name="q"
              defaultValue={p.q}
              placeholder="Search reference, location, reporter…"
              aria-label="Search reports"
            />
            <select
              name="status"
              defaultValue={p.status || ""}
              aria-label="Filter by status"
            >
              <option value="">All statuses</option>
              <option value="PENDING">Pending</option>
              <option value="IN_PROGRESS">In progress</option>
              <option value="RESOLVED">Resolved</option>
            </select>
            <select
              name="sort"
              defaultValue={p.sort || "newest"}
              aria-label="Sort reports"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
            <button
              className="btn btn-dark"
              type="submit"
              style={{ padding: "9px 13px", fontSize: 12 }}
            >
              Apply filters
            </button>
          </form>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Reference / description</th>
                <th>Reporter</th>
                <th>Location</th>
                <th>Submitted</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((r) => (
                <tr key={r.id}>
                  <td>
                    <Link
                      className="report-ref"
                      href={`/admin/reports/${r.id}`}
                    >
                      {r.reference}
                    </Link>
                    <div className="report-sub">
                      {r.description.slice(0, 60)}
                      {r.description.length > 60 ? "…" : ""}
                    </div>
                  </td>
                  <td>
                    {r.reporter.name}
                    <div className="report-sub">{r.reporter.email}</div>
                  </td>
                  <td>
                    {r.landmark ||
                      `${r.latitude.toFixed(3)}, ${r.longitude.toFixed(3)}`}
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
                      Open →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {reports.length === 0 && (
            <div className="empty-state">
              <h3>No matching reports</h3>
              <p>Try a different search term or status filter.</p>
            </div>
          )}
        </div>
        {total > 0 && (
          <div className="panel-head">
            <span className="form-help">
              Showing {(page - 1) * pageSize + 1}–
              {Math.min(page * pageSize, total)} of {total}
            </span>
            <span style={{ display: "flex", gap: 12 }}>
              {page > 1 && (
                <Link
                  className="table-link"
                  href={`?q=${encodeURIComponent(p.q || "")}&status=${status || ""}&sort=${p.sort || "newest"}&page=${page - 1}`}
                >
                  ← Previous
                </Link>
              )}
              {page < pages && (
                <Link
                  className="table-link"
                  href={`?q=${encodeURIComponent(p.q || "")}&status=${status || ""}&sort=${p.sort || "newest"}&page=${page + 1}`}
                >
                  Next →
                </Link>
              )}
            </span>
          </div>
        )}
      </section>
    </AdminShell>
  );
}
