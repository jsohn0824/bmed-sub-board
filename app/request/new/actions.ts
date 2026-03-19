"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { notifyNewRequest } from "@/lib/notifications";
import { requireUserProfile } from "@/lib/data";

function getField(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

export async function createSubRequestAction(formData: FormData) {
  const { supabase, profile } = await requireUserProfile();
  const sectionName = getField(formData, "sectionName");
  const shiftDate = getField(formData, "shiftDate");
  const startTime = getField(formData, "startTime");
  const endTime = getField(formData, "endTime");
  const location = getField(formData, "location");
  const reason = getField(formData, "reason");
  const coverageNotes = getField(formData, "coverageNotes");

  if (!sectionName || !shiftDate || !startTime || !endTime) {
    redirect("/request/new?error=Please%20fill%20out%20the%20required%20fields");
  }

  if (endTime <= startTime) {
    redirect("/request/new?error=End%20time%20must%20be%20after%20start%20time");
  }

  const { data, error } = await supabase
    .from("sub_requests")
    .insert({
      requester_id: profile.id,
      course_code: profile.course_code,
      section_name: sectionName,
      shift_date: shiftDate,
      start_time: startTime,
      end_time: endTime,
      location: location || null,
      reason: reason || null,
      coverage_notes: coverageNotes || null
    })
    .select("id")
    .single();

  if (error || !data) {
    redirect(`/request/new?error=${encodeURIComponent(error?.message ?? "Unable to create request")}`);
  }

  await notifyNewRequest((data as { id: string }).id);
  revalidatePath("/dashboard");
  redirect("/dashboard?created=1");
}
