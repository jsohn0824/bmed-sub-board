import { DashboardShell } from "@/components/dashboard-shell";
import { PendingButton } from "@/components/pending-button";
import { StatusPill } from "@/components/status-pill";
import { getSubRequestById } from "@/lib/data";
import { extractFirst, formatDateLabel, formatTimeRange } from "@/lib/utils";

import { cancelRequestAction, claimRequestAction } from "./actions";

type RequestDetailPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function RequestDetailPage({ params, searchParams }: RequestDetailPageProps) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  const { profile, request } = await getSubRequestById(resolvedParams.id);
  const error = extractFirst(resolvedSearchParams.error);

  if (!request) {
    return (
      <DashboardShell profile={profile}>
        <section className="form-card">
          <h1 className="section-title">Request not found.</h1>
          <p className="muted">This request may have been deleted or may belong to another course board.</p>
        </section>
      </DashboardShell>
    );
  }

  const isRequester = request.requester_id === profile.id;
  const isClaimedByMe = request.claimed_by === profile.id;
  const canClaim = request.status === "open" && !isRequester;
  const canCancel = isRequester || profile.role !== "ta";

  return (
    <DashboardShell profile={profile}>
      <section className="detail-grid">
        <article className="panel stack">
          <div className="request-header">
            <div>
              <p className="kicker">{request.course_code}</p>
              <h1 className="section-title">{request.section_name}</h1>
            </div>
            <StatusPill status={request.status} />
          </div>

          {error ? <div className="notice notice-error">{error}</div> : null}

          <div className="meta-grid">
            <div className="meta-box">
              <span className="label">Shift date</span>
              <strong>{formatDateLabel(request.shift_date)}</strong>
            </div>
            <div className="meta-box">
              <span className="label">Time</span>
              <strong>{formatTimeRange(request.start_time, request.end_time)}</strong>
            </div>
            <div className="meta-box">
              <span className="label">Location</span>
              <strong>{request.location ?? "TBD"}</strong>
            </div>
            <div className="meta-box">
              <span className="label">Requested by</span>
              <strong>{request.requester?.full_name ?? "Unknown TA"}</strong>
              <div className="muted">{request.requester?.email}</div>
            </div>
          </div>

          <div className="callout">
            <span className="label">Reason</span>
            <div>{request.reason ?? "No reason provided."}</div>
          </div>

          <div className="callout">
            <span className="label">Coverage notes</span>
            <div>{request.coverage_notes ?? "No extra instructions were added."}</div>
          </div>
        </article>

        <aside className="stack">
          <div className="panel">
            <p className="kicker">Coverage status</p>
            <h2 className="card-title">
              {request.claimer?.full_name
                ? `Claimed by ${request.claimer.full_name}`
                : request.status === "cancelled"
                  ? "Request closed"
                  : "Waiting for a TA"}
            </h2>
            <p className="muted">
              {request.claimer?.email
                ? `Confirmation was sent to ${request.requester?.email}.`
                : "The first TA to claim this request locks the shift and updates the dashboard."}
            </p>
            <div className="divider" />
            <div className="stack">
              {canClaim ? (
                <form action={claimRequestAction}>
                  <input type="hidden" name="requestId" value={request.id} />
                  <PendingButton pendingLabel="Claiming...">Claim this shift</PendingButton>
                </form>
              ) : null}

              {isClaimedByMe ? <div className="notice notice-success">You are the assigned substitute for this shift.</div> : null}

              {canCancel ? (
                <form action={cancelRequestAction}>
                  <input type="hidden" name="requestId" value={request.id} />
                  <PendingButton className="button-danger" pendingLabel="Cancelling...">
                    Cancel request
                  </PendingButton>
                </form>
              ) : null}
            </div>
          </div>

          <div className="panel">
            <p className="kicker">Suggested practice</p>
            <h2 className="card-title">Use email for alerts, not the only record</h2>
            <p className="muted">
              The dashboard keeps the final state. Email is there to get eyes on a new request quickly, but the board
              shows whether someone actually claimed it.
            </p>
          </div>
        </aside>
      </section>
    </DashboardShell>
  );
}
