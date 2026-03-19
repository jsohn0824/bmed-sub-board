import { redirect } from "next/navigation";

import { LoginForm } from "@/components/login-form";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { extractFirst } from "@/lib/utils";

type LoginPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/dashboard");
  }

  const resolvedSearchParams = await searchParams;
  const error = extractFirst(resolvedSearchParams.error);

  return (
    <main className="hero">
      <div className="shell form-card">
        <p className="kicker">Georgia Tech sign-in</p>
        <h1 className="section-title">Enter your `@gatech.edu` email.</h1>
        <p className="hero-copy">
          This app uses Supabase magic-link authentication. Once you click the sign-in link in your inbox, your
          dashboard session is created automatically.
        </p>

        {error ? <div className="notice notice-error">{error}</div> : null}

        <LoginForm />
      </div>
    </main>
  );
}
