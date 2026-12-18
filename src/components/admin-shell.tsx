import Link from "next/link";
import { Brand } from "@/components/brand";
import {
  LayoutDashboard,
  ClipboardList,
  ShieldCheck,
  UserRound,
  LogOut,
} from "lucide-react";
import { logoutAction } from "@/app/actions/auth";
export function AdminShell({
  children,
  active,
}: {
  children: React.ReactNode;
  active: "dashboard" | "reports";
}) {
  return (
    <div className="layout">
      <aside className="sidebar">
        <Brand />
        <div className="side-label">Operations</div>
        <nav className="side-links" aria-label="Administrator navigation">
          <Link
            className={`side-link ${active === "dashboard" ? "active" : ""}`}
            href="/admin"
          >
            <LayoutDashboard size={16} /> Overview
          </Link>
          <Link
            className={`side-link ${active === "reports" ? "active" : ""}`}
            href="/admin/reports"
          >
            <ClipboardList size={16} /> All reports
          </Link>
        </nav>
        <div className="sidebar-bottom">
          <div className="side-link" style={{ cursor: "default" }}>
            <ShieldCheck size={16} /> Staff workspace
          </div>
          <form action={logoutAction}>
            <button
              className="side-link"
              style={{
                width: "100%",
                border: 0,
                background: "transparent",
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              <LogOut size={16} /> Sign out
            </button>
          </form>
        </div>
      </aside>
      <div className="admin-main">
        <header className="admin-top">
          <span style={{ fontWeight: 700, color: "#143d53" }}>
            CityLight Operations
          </span>
          <span
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              color: "#647983",
            }}
          >
            <UserRound size={16} /> Administrator
          </span>
        </header>
        <main className="admin-content">{children}</main>
      </div>
    </div>
  );
}
