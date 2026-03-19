import { NextRequest, NextResponse } from "next/server";

import { upsertProfileFromUser } from "@/lib/data";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { buildAppUrl, isGeorgiaTechEmail } from "@/lib/utils";

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const nextPath = requestUrl.searchParams.get("next");
  const next = nextPath && nextPath.startsWith("/") ? nextPath : "/dashboard";

  if (!code) {
    return NextResponse.redirect(buildAppUrl("/login?error=Missing%20auth%20code"));
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return NextResponse.redirect(buildAppUrl(`/login?error=${encodeURIComponent(error.message)}`));
  }

  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user?.email || !isGeorgiaTechEmail(user.email)) {
    await supabase.auth.signOut();
    return NextResponse.redirect(buildAppUrl("/login?error=Only%20Georgia%20Tech%20emails%20are%20allowed"));
  }

  await upsertProfileFromUser(supabase, user);
  return NextResponse.redirect(buildAppUrl(next));
}
