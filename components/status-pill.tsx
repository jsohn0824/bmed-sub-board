import { RequestStatus } from "@/lib/types";
import { formatStatusLabel } from "@/lib/utils";

export function StatusPill({ status }: { status: RequestStatus }) {
  return <span className={`status-pill status-${status}`}>{formatStatusLabel(status)}</span>;
}
