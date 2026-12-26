import Link from "next/link";
import {
  ArrowRight,
  Camera,
  Check,
  ClipboardCheck,
  Clock3,
  ShieldCheck,
  Sparkles,
  UsersRound,
  Wrench,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { auth } from "@/auth";

export default async function Home() {
  const session = await auth();
  const reportHref = !session
    ? "/register"
    : session.user.role === "ADMIN"
      ? "/admin"
      : session.user.role === "TECHNICIAN" ? "/technician" : "/reports/new";
  return (
    <>
      <SiteHeader />
      <main>
        <section className="hero">
          <div className="container hero-inner">
            <div>
              <span className="eyebrow">
                <Sparkles size={14} /> A brighter, safer city starts here
              </span>
              <h1>
                Light the way.
                <br />
                We’ll take it from here.
              </h1>
              <p>
                Report a streetlight that’s out, flickering, or damaged. Our
                public works team will take a look and keep you updated from
                first review to repair.
              </p>
              <div className="hero-actions">
                <Link className="btn" href={reportHref}>
                  {session?.user.role === "TECHNICIAN" ? "View assigned repairs" : session?.user.role === "ADMIN" ? "Open dashboard" : "Report a streetlight fault"} <ArrowRight size={17} />
                </Link>
                <a className="btn btn-outline" href="#how-it-works">
                  See how it works
                </a>
                {!session && <Link className="btn btn-outline" href="/technician/login">
                  Technician portal
                </Link>}
              </div>
              <div className="hero-note">
                A quick report helps make every trip home a little safer.
              </div>
            </div>
            <div
              className="hero-art"
              role="img"
              aria-label="Photograph of a quiet road illuminated by streetlights at night"
            />
          </div>
        </section>
        <section className="trust-strip">
          <div className="container trust-inner">
            <span className="trust-label">
              A service built around your neighborhood
            </span>
            <span className="trust-item">
              <ShieldCheck size={18} color="#0c776f" /> Secure, private
              reporting
            </span>
            <span className="trust-item">
              <Clock3 size={18} color="#0c776f" /> Updates at every step
            </span>
            <span className="trust-item">
              <UsersRound size={18} color="#0c776f" /> City team, on the ground
            </span>
          </div>
        </section>
        <section className="section" id="how-it-works">
          <div className="container">
            <div className="section-heading">
              <span className="eyebrow" style={{ color: "#0c776f" }}>
                Simple by design
              </span>
              <h2>From report to repair</h2>
              <p>
                Three straightforward steps help our maintenance teams
                understand what’s happening and get to the right place.
              </p>
            </div>
            <div className="cards">
              <article className="card">
                <span className="step-number">STEP 01</span>
                <div className="step-icon">
                  <Camera size={21} />
                </div>
                <h3>Show us what’s wrong</h3>
                <p>
                  Share a photo, a short description, and the light’s location.
                  Your report takes just a few minutes.
                </p>
              </article>
              <article className="card">
                <span className="step-number">STEP 02</span>
                <div className="step-icon">
                  <ClipboardCheck size={21} />
                </div>
                <h3>We review and assign</h3>
                <p>
                  City staff check the details and assign the repair to the
                  right public works crew.
                </p>
              </article>
              <article className="card">
                <span className="step-number">STEP 03</span>
                <div className="step-icon">
                  <Wrench size={21} />
                </div>
                <h3>Track the fix</h3>
                <p>
                  Follow progress in your account. We’ll update your report when
                  work is underway and complete.
                </p>
              </article>
            </div>
            <div className="cta-band" style={{ marginTop: 28 }}>
              <div>
                <h2>Noticed a light out on your street?</h2>
                <p>
                  A small report can make a real difference to everyone who
                  passes by.
                </p>
              </div>
              <Link className="btn" href={reportHref}>
                {session?.user.role === "TECHNICIAN" ? "View assigned repairs" : session?.user.role === "ADMIN" ? "Open dashboard" : "Make a report"} <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </section>
      </main>
      <footer className="footer">
        <div className="container footer-row">
          <span className="brand">
            <span className="brand-icon">
              <Check size={19} />
            </span>
            <span>
              CityLight
              <span
                style={{
                  display: "block",
                  fontSize: 10,
                  fontWeight: 500,
                  opacity: 0.7,
                }}
              >
                STREETLIGHT RESPONSE
              </span>
            </span>
          </span>
          <span className="footer-note">
            A public service for safer, well-lit streets.
          </span>
          <span className="footer-note">
            For emergencies, call your local emergency number.
          </span>
        </div>
      </footer>
    </>
  );
}
