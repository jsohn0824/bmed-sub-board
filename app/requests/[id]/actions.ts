"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { notifyRequestCancelled, notifyRequestClaimed } from "@/lib/notifications";
import { requireUserProfile } from "@/lib/data";

function redirectWithError(id: string, message: string) {
  redirect(`/requests/${id}?error=${encodeURIComponent(message)}`);
}

export async function claimRequestAction(formData: FormData) {
  const requestId = String(formData.get("requestId") ?? "");
  const { supabase, profile } = await requireUserProfile();

  if (!requestId) {
    redirect("/dashboard");
  }

  const currentRequest = await supabase
    .from("sub_requests")
    .select("id, requester_id, status")
    .eq("id", requestId)
    .maybeSingle();

  const request = currentRequest.data as { id: string; requester_id: string; status: string } | null;

  if (!request) {
    redirectWithError(requestId, "Request not found.");
  }

  if (request.requester_id === profile.id) {
    redirectWithError(requestId, "You cannot claim your own request.");
  }

  if (request.status !== "open") {
    redirectWithError(requestId, "This request is no longer open.");
  }

  const { data, error } = await supabase
    .from("sub_requests")
    .update({
      claimed_by: profile.id,
      status: "claimed",
      claimed_at: new Date().toISOString()
    })
    .eq("id", requestId)
    .eq("status", "open")
    .is("claimed_by", null)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    redirectWithError(requestId, "Another TA may have already claimed this shift.");
  }

  await notifyRequestClaimed(requestId);
  revalidatePath("/dashboard");
  revalidatePath(`/requests/${requestId}`);
  redirect("/dashboard?claimed=1");
}

export async function cancelRequestAction(formData: FormData) {
  const requestId = String(formData.get("requestId") ?? "");
  const { supabase, profile } = await requireUserProfile();

  if (!requestId) {
    redirect("/dashboard");
  }

  const currentRequest = await supabase
    .from("sub_requests")
    .select("id, requester_id")
    .eq("id", requestId)
    .maybeSingle();

  const request = currentRequest.data as { id: string; requester_id: string } | null;

  if (!request) {
    redirectWithError(requestId, "Request not found.");
  }

  if (request.requester_id !== profile.id && profile.role === "ta") {
    redirectWithError(requestId, "Only the requester or course leads can cancel this request.");
  }

  const { error } = await supabase
    .from("sub_requests")
    .update({
      status: "cancelled"
    })
    .eq("id", requestId);

  if (error) {
    redirectWithError(requestId, error.message);
  }

  await notifyRequestCancelled(requestId);
  revalidatePath("/dashboard");
  redirect("/dashboard?cancelled=1");
}
