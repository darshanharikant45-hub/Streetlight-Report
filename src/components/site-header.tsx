import Link from "next/link";
import { auth } from "@/auth";
import { Brand } from "@/components/brand";
import { LogIn } from "lucide-react";
import { logoutAction } from "@/app/actions/auth";
export async function SiteHeader() {
  const session = await auth();
  const href = !session
    ? "/login"
    : session.user.role === "ADMIN"
      ? "/admin"
      : "/reports";
  return (
    <header className="topbar">
      <div className="container nav-row">
        <Brand />
        <nav className="nav" aria-label="Main navigation">
          <Link className="hide-mobile" href="/#how-it-works">
            How it works
          </Link>
          {session ? (
            <>
              <Link className="hide-mobile" href={href}>
                {session.user.role === "ADMIN" ? "Dashboard" : "My reports"}
              </Link>
              <form action={logoutAction}>
                <button className="btn btn-outline" type="submit">
                  Sign out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link className="hide-mobile" href="/login">
                <LogIn size={15} /> Sign in
              </Link>
              <Link href="/register" className="btn">
                Report a fault
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
