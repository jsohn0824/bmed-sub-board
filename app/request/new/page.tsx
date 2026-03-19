import { DashboardShell } from "@/components/dashboard-shell";
import { PendingButton } from "@/components/pending-button";
import { requireUserProfile } from "@/lib/data";
import { extractFirst } from "@/lib/utils";

import { createSubRequestAction } from "./actions";

type NewRequestPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function NewRequestPage({ searchParams }: NewRequestPageProps) {
  const { profile } = await requireUserProfile();
  const resolvedSearchParams = await searchParams;
  const error = extractFirst(resolvedSearchParams.error);

  return (
    <DashboardShell profile={profile}>
      <section className="form-card">
        <p className="kicker">Post a substitute request</p>
        <h1 className="section-title">Describe the shift that needs coverage.</h1>
        <p className="hero-copy">
          As soon as you submit this form, the request appears on the dashboard and the notification helper can email
          the rest of the TA roster.
        </p>

        {error ? <div className="notice notice-error">{error}</div> : null}

        <form action={createSubRequestAction} className="stack">
          <div className="form-grid">
            <div className="field">
              <label htmlFor="sectionName">Section or duty name</label>
              <input className="input" id="sectionName" name="sectionName" placeholder="Tuesday lab section A" required />
            </div>

            <div className="field">
              <label htmlFor="location">Location</label>
              <input className="input" id="location" name="location" placeholder="Whitaker 2103" />
            </div>

            <div className="field">
              <label htmlFor="shiftDate">Date</label>
              <input className="input" id="shiftDate" name="shiftDate" type="date" required />
            </div>

            <div className="field">
              <label htmlFor="startTime">Start time</label>
              <input className="input" id="startTime" name="startTime" type="time" required />
            </div>

            <div className="field">
              <label htmlFor="endTime">End time</label>
              <input className="input" id="endTime" name="endTime" type="time" required />
            </div>

            <div className="field-full">
              <label htmlFor="reason">Reason</label>
              <textarea
                className="textarea"
                id="reason"
                name="reason"
                placeholder="Optional short explanation for why you need coverage."
              />
            </div>

            <div className="field-full">
              <label htmlFor="coverageNotes">Coverage notes</label>
              <textarea
                className="textarea"
                id="coverageNotes"
                name="coverageNotes"
                placeholder="Anything the substitute should know: section prep, attendance instructions, equipment notes, etc."
              />
            </div>
          </div>

          <div className="button-row">
            <PendingButton pendingLabel="Posting request...">Publish request</PendingButton>
          </div>
        </form>
      </section>
    </DashboardShell>
  );
}
