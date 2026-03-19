import Link from "next/link";

import { StatusPill } from "@/components/status-pill";
import { SubRequestWithProfiles } from "@/lib/types";
import { formatDateLabel, formatTimeRange } from "@/lib/utils";

type RequestCardProps = {
  request: SubRequestWithProfiles;
  currentUserId: string;
};

export function RequestCard({ request, currentUserId }: RequestCardProps) {
  const isMine = request.requester_id === currentUserId;

  return (
    <article className="request-card">
      <div className="request-header">
        <div>
          <p className="kicker">{request.course_code}</p>
          <h3 className="card-title">{request.section_name}</h3>
        </div>
        <StatusPill status={request.status} />
      </div>

      <div className="meta-row muted">
        <span>{formatDateLabel(request.shift_date)}</span>
        <span>{formatTimeRange(request.start_time, request.end_time)}</span>
        <span>{request.location ?? "Location TBD"}</span>
      </div>

      <div className="meta-grid">
        <div className="meta-box">
          <span className="label">Requested by</span>
          <strong>{request.requester?.full_name ?? "Unknown TA"}</strong>
          <div className="muted">{request.requester?.email ?? "No email"}</div>
        </div>
        <div className="meta-box">
          <span className="label">Coverage</span>
          <strong>
            {request.claimer?.full_name
              ? `Claimed by ${request.claimer.full_name}`
              : isMine
                ? "Waiting for another TA"
                : "Available to claim"}
          </strong>
          <div className="muted">{request.claimer?.email ?? "No one has claimed this shift yet."}</div>
        </div>
      </div>

      <div>
        <span className="label">Notes</span>
        <div className="muted">{request.coverage_notes ?? request.reason ?? "No additional notes provided."}</div>
      </div>

      <div className="button-row">
        <Link className="button-secondary" href={`/requests/${request.id}`}>
          View details
        </Link>
        {request.status === "open" && !isMine ? (
          <span className="muted">First TA to claim it locks the request.</span>
        ) : null}
      </div>
    </article>
  );
}
