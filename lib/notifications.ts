import { Resend } from "resend";

import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { SubRequestWithProfiles } from "@/lib/types";
import { buildAppUrl, formatDateLabel, formatTimeRange } from "@/lib/utils";

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

function isConfigured() {
  return Boolean(resend && process.env.NOTIFICATION_FROM_EMAIL);
}

async function fetchRequestDetails(requestId: string) {
  const admin = createAdminSupabaseClient();

  if (!admin) {
    return null;
  }

  const { data } = await admin
    .from("sub_requests")
    .select(
      `
        *,
        requester:profiles!sub_requests_requester_id_fkey(full_name, email),
        claimer:profiles!sub_requests_claimed_by_fkey(full_name, email)
      `
    )
    .eq("id", requestId)
    .maybeSingle();

  return (data as SubRequestWithProfiles | null) ?? null;
}

async function insertNotificationLog(
  requestId: string,
  recipients: string[],
  templateKey: string,
  status: "sent" | "skipped"
) {
  const admin = createAdminSupabaseClient();

  if (!admin || recipients.length === 0) {
    return;
  }

  await admin.from("notification_log").insert(
    recipients.map((recipientEmail) => ({
      sub_request_id: requestId,
      recipient_email: recipientEmail,
      channel: "email",
      template_key: templateKey,
      status
    }))
  );
}

function requestSummary(request: SubRequestWithProfiles) {
  return `${request.section_name} on ${formatDateLabel(request.shift_date)} from ${formatTimeRange(
    request.start_time,
    request.end_time
  )}`;
}

export async function notifyNewRequest(requestId: string) {
  const admin = createAdminSupabaseClient();
  const request = await fetchRequestDetails(requestId);

  if (!admin || !request) {
    return;
  }

  const { data: recipients } = await admin
    .from("profiles")
    .select("email")
    .eq("course_code", request.course_code)
    .neq("id", request.requester_id);

  const emails = (recipients ?? []).map((profile) => profile.email).filter(Boolean);

  if (emails.length === 0) {
    return;
  }

  if (!isConfigured()) {
    await insertNotificationLog(requestId, emails, "new_request", "skipped");
    return;
  }

  const requestUrl = buildAppUrl(`/requests/${request.id}`);
  const subject = `Coverage needed: ${request.section_name} on ${formatDateLabel(request.shift_date)}`;
  const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.5;">
      <h2>BMED 1000 coverage request</h2>
      <p><strong>${request.requester?.full_name ?? "A TA"}</strong> needs coverage for ${requestSummary(request)}.</p>
      <p>Location: ${request.location ?? "TBD"}</p>
      <p>Reason: ${request.reason ?? "No reason provided"}</p>
      <p>Notes: ${request.coverage_notes ?? "No extra notes"}</p>
      <p><a href="${requestUrl}">Open the request and claim it</a></p>
    </div>
  `;

  await resend!.emails.send({
    from: process.env.NOTIFICATION_FROM_EMAIL!,
    to: emails,
    subject,
    html
  });

  await insertNotificationLog(requestId, emails, "new_request", "sent");
}

export async function notifyRequestClaimed(requestId: string) {
  const request = await fetchRequestDetails(requestId);

  if (!request?.requester?.email) {
    return;
  }

  const recipients = [request.requester.email];

  if (!isConfigured()) {
    await insertNotificationLog(requestId, recipients, "request_claimed", "skipped");
    return;
  }

  const requestUrl = buildAppUrl(`/requests/${request.id}`);
  const subject = `Coverage confirmed: ${request.section_name}`;
  const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.5;">
      <h2>Your BMED 1000 shift is covered</h2>
      <p><strong>${request.claimer?.full_name ?? "Another TA"}</strong> claimed ${requestSummary(request)}.</p>
      <p><a href="${requestUrl}">Open the request details</a></p>
    </div>
  `;

  await resend!.emails.send({
    from: process.env.NOTIFICATION_FROM_EMAIL!,
    to: recipients,
    subject,
    html
  });

  await insertNotificationLog(requestId, recipients, "request_claimed", "sent");
}

export async function notifyRequestCancelled(requestId: string) {
  const request = await fetchRequestDetails(requestId);

  if (!request) {
    return;
  }

  const recipients = [request.requester?.email, request.claimer?.email].filter(Boolean) as string[];

  if (recipients.length === 0) {
    return;
  }

  if (!isConfigured()) {
    await insertNotificationLog(requestId, recipients, "request_cancelled", "skipped");
    return;
  }

  const subject = `Coverage request cancelled: ${request.section_name}`;
  const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.5;">
      <h2>BMED 1000 request cancelled</h2>
      <p>The request for ${requestSummary(request)} has been cancelled.</p>
    </div>
  `;

  await resend!.emails.send({
    from: process.env.NOTIFICATION_FROM_EMAIL!,
    to: recipients,
    subject,
    html
  });

  await insertNotificationLog(requestId, recipients, "request_cancelled", "sent");
}
