import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";

import { createServerSupabaseClient } from "@/lib/supabase/server";
import { DashboardSnapshot, Profile, SubRequestWithProfiles } from "@/lib/types";
import { deriveNameFromEmail, getMonthStartIso, isGeorgiaTechEmail } from "@/lib/utils";

export async function upsertProfileFromUser(supabase: any, user: User) {
  if (!user.email || !isGeorgiaTechEmail(user.email)) {
    throw new Error("Only @gatech.edu accounts can use this application.");
  }

  const fullName =
    user.user_metadata?.full_name ||
    user.user_metadata?.name ||
    deriveNameFromEmail(user.email);

  await supabase.from("profiles").upsert({
    id: user.id,
    full_name: fullName,
    email: user.email,
    course_code: "BMED 1000"
  });
}

export async function requireUserProfile() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  let { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  profile = (profile as Profile | null) ?? null;

  if (!profile) {
    await upsertProfileFromUser(supabase, user);
    const result = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
    profile = (result.data as Profile | null) ?? null;
  }

  if (!profile) {
    throw new Error("Unable to create or load the signed-in profile.");
  }

  return {
    supabase,
    user,
    profile
  };
}

export async function getDashboardSnapshot(): Promise<DashboardSnapshot> {
  const { supabase, profile } = await requireUserProfile();

  const openRequestsQuery = supabase
    .from("sub_requests")
    .select(
      `
        *,
        requester:profiles!sub_requests_requester_id_fkey(full_name, email),
        claimer:profiles!sub_requests_claimed_by_fkey(full_name, email)
      `
    )
    .in("status", ["open", "claimed"])
    .eq("course_code", profile.course_code)
    .order("shift_date", { ascending: true })
    .order("start_time", { ascending: true });

  const myRequestsQuery = supabase
    .from("sub_requests")
    .select(
      `
        *,
        requester:profiles!sub_requests_requester_id_fkey(full_name, email),
        claimer:profiles!sub_requests_claimed_by_fkey(full_name, email)
      `
    )
    .eq("requester_id", profile.id)
    .order("shift_date", { ascending: false })
    .order("start_time", { ascending: false })
    .limit(12);

  const coveredCountQuery = supabase
    .from("sub_requests")
    .select("*", { count: "exact", head: true })
    .eq("claimed_by", profile.id)
    .gte("shift_date", getMonthStartIso());

  const [openRequestsResult, myRequestsResult, coveredCountResult] = await Promise.all([
    openRequestsQuery,
    myRequestsQuery,
    coveredCountQuery
  ]);

  const openRequests = (openRequestsResult.data ?? []) as SubRequestWithProfiles[];
  const myRequests = (myRequestsResult.data ?? []) as SubRequestWithProfiles[];

  return {
    profile,
    openRequests,
    myRequests,
    stats: {
      openCoverageCount: openRequests.filter((request) => request.status === "open").length,
      myOutstandingCount: myRequests.filter((request) => request.status === "open").length,
      coveredThisMonthCount: coveredCountResult.count ?? 0
    }
  };
}

export async function getSubRequestById(id: string) {
  const { supabase, profile } = await requireUserProfile();

  const { data } = await supabase
    .from("sub_requests")
    .select(
      `
        *,
        requester:profiles!sub_requests_requester_id_fkey(full_name, email),
        claimer:profiles!sub_requests_claimed_by_fkey(full_name, email)
      `
    )
    .eq("id", id)
    .eq("course_code", profile.course_code)
    .maybeSingle();

  return {
    profile,
    request: (data as SubRequestWithProfiles | null) ?? null
  };
}
