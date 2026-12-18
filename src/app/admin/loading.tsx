import { AdminShell } from "@/components/admin-shell";
export default function LoadingAdmin() {
  return (
    <AdminShell active="dashboard">
      <div aria-busy="true" aria-label="Loading operations dashboard">
        <div
          className="skeleton"
          style={{ height: 34, width: 280, marginBottom: 24 }}
        />
        <div className="metrics">
          {[1, 2, 3, 4].map((n) => (
            <div
              className="skeleton"
              key={n}
              style={{ height: 118, borderRadius: 10 }}
            />
          ))}
        </div>
        <div className="skeleton" style={{ height: 360, borderRadius: 10 }} />
        <span className="sr-only">Loading operations dashboard…</span>
      </div>
    </AdminShell>
  );
}
