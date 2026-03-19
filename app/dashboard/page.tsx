import Link from "next/link";

import { DashboardShell } from "@/components/dashboard-shell";
import { RequestCard } from "@/components/request-card";
import { getDashboardSnapshot } from "@/lib/data";
import { extractFirst } from "@/lib/utils";

type DashboardPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
  const snapshot = await getDashboardSnapshot();
  const resolvedSearchParams = await searchParams;
  const created = extractFirst(resolvedSearchParams.created);
  const claimed = extractFirst(resolvedSearchParams.claimed);
  const cancelled = extractFirst(resolvedSearchParams.cancelled);

  return (
    <DashboardShell profile={snapshot.profile}>
      <section className="dashboard-grid">
        <article className="stat-card">
          <p className="kicker">Open board</p>
          <h2 className="card-title">Coverage still needed</h2>
          <p className="stat-value">{snapshot.stats.openCoverageCount}</p>
          <p className="muted">Requests that have not yet been claimed.</p>
        </article>
        <article className="stat-card">
          <p className="kicker">Your requests</p>
          <h2 className="card-title">Still waiting</h2>
          <p className="stat-value">{snapshot.stats.myOutstandingCount}</p>
          <p className="muted">Open requests that you submitted.</p>
        </article>
        <article className="stat-card">
          <p className="kicker">This month</p>
          <h2 className="card-title">Shifts you covered</h2>
          <p className="stat-value">{snapshot.stats.coveredThisMonthCount}</p>
          <p className="muted">Claimed requests with your account as the substitute.</p>
        </article>
      </section>

      {created ? <div className="notice notice-success">Your request is live and the notification step has been queued.</div> : null}
      {claimed ? <div className="notice notice-success">You claimed the shift. The original requester has been notified.</div> : null}
      {cancelled ? <div className="notice notice-success">The request was cancelled.</div> : null}

      <section className="request-grid">
        <div className="stack">
          <div className="row" style={{ justifyContent: "space-between" }}>
            <div>
              <p className="kicker">Shared board</p>
              <h2 className="section-title">Open and recently covered requests</h2>
            </div>
            <Link className="button" href="/request/new">
              Create request
            </Link>
          </div>

          {snapshot.openRequests.length === 0 ? (
            <div className="empty-state">No requests are on the board right now.</div>
          ) : (
            snapshot.openRequests.map((request) => (
              <RequestCard key={request.id} currentUserId={snapshot.profile.id} request={request} />
            ))
          )}
        </div>

        <aside className="stack">
          <div className="panel">
            <p className="kicker">Your recent posts</p>
            <h2 className="card-title">Request history</h2>
            <div className="divider" />
            {snapshot.myRequests.length === 0 ? (
              <p className="muted">You have not posted any requests yet.</p>
            ) : (
              <ul className="list">
                {snapshot.myRequests.map((request) => (
                  <li key={request.id}>
                    <Link href={`/requests/${request.id}`}>
                      <strong>{request.section_name}</strong>
                    </Link>
                    <span className="muted">
                      {request.shift_date} · {request.start_time.slice(0, 5)}-{request.end_time.slice(0, 5)} · {request.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="panel">
            <p className="kicker">Operating notes</p>
            <h2 className="card-title">How this is meant to run</h2>
            <ul className="list muted">
              <li>Email is the default alert path because every TA already checks it.</li>
              <li>The dashboard is the system of record for whether a shift is still open or already covered.</li>
              <li>Head TAs can be promoted in the `profiles` table if you want stronger admin oversight later.</li>
            </ul>
          </div>
        </aside>
      </section>
    </DashboardShell>
  );
}
