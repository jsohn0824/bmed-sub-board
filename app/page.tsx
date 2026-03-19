import Link from "next/link";
import { redirect } from "next/navigation";

import { createServerSupabaseClient } from "@/lib/supabase/server";

export default async function HomePage() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/dashboard");
  }

  return (
    <main className="hero">
      <div className="shell hero-card">
        <span className="eyebrow">TA shift coverage, minus the group chat chaos</span>
        <div className="hero-grid">
          <section>
            <h1 className="hero-title">A clean substitute board for BMED 1000.</h1>
            <p className="hero-copy">
              Post an absence, alert the rest of the TA team by email, and let the first available TA claim the
              shift. The dashboard gives everyone one source of truth instead of scattered messages.
            </p>
            <div className="hero-actions">
              <Link className="button" href="/login">
                Sign in with Georgia Tech email
              </Link>
              <a className="button-secondary" href="#features">
                See how it works
              </a>
            </div>
          </section>

          <aside className="panel">
            <p className="kicker">Recommended workflow</p>
            <h2 className="section-title">Email first, dashboard second</h2>
            <ul className="list muted">
              <li>Use magic-link sign-in so every TA account is tied to `@gatech.edu`.</li>
              <li>Send email when a request opens or gets claimed.</li>
              <li>Keep the dashboard as the authoritative request status board.</li>
              <li>Add push notifications only if the staff stops responding to email quickly enough.</li>
            </ul>
          </aside>
        </div>
      </div>

      <section className="shell" id="features">
        <div className="feature-grid">
          <article className="feature-card">
            <p className="kicker">1. Request</p>
            <h2 className="card-title">Post the exact shift</h2>
            <p className="muted">Date, time, section, location, and context are all stored in one place.</p>
          </article>
          <article className="feature-card">
            <p className="kicker">2. Notify</p>
            <h2 className="card-title">Email the TA roster</h2>
            <p className="muted">The app can email everyone else on the course staff as soon as a request is created.</p>
          </article>
          <article className="feature-card">
            <p className="kicker">3. Claim</p>
            <h2 className="card-title">Lock the request</h2>
            <p className="muted">The first TA to claim it marks the shift as covered and triggers confirmation.</p>
          </article>
        </div>
      </section>
    </main>
  );
}
