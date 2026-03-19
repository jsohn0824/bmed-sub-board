import Link from "next/link";

import { signOutAction } from "@/app/actions";
import { Profile } from "@/lib/types";

export function DashboardShell({
  profile,
  children
}: {
  profile: Profile;
  children: React.ReactNode;
}) {
  return (
    <>
      <header className="app-header">
        <div className="shell nav-row">
          <div>
            <p className="kicker">Georgia Tech BMED 1000</p>
            <h1 className="app-title">BMED Sub Board</h1>
            <p className="app-subtitle">
              Signed in as {profile.full_name} ({profile.role})
            </p>
          </div>
          <div className="button-row">
            <Link className="button-secondary" href="/dashboard">
              Dashboard
            </Link>
            <Link className="button" href="/request/new">
              New request
            </Link>
            <form action={signOutAction} className="signout-form">
              <button className="button-ghost" type="submit">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="shell">{children}</main>
      <footer className="shell footer">Email is the primary alert channel. Dashboard reflects the live request state.</footer>
    </>
  );
}
