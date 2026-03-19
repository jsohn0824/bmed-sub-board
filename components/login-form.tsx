"use client";

import { useState } from "react";

import { createClient } from "@/lib/supabase/client";
import { buildAppUrl, isGeorgiaTechEmail } from "@/lib/utils";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<{
    status: "idle" | "loading" | "success" | "error";
    message?: string;
  }>({
    status: "idle"
  });

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!isGeorgiaTechEmail(email)) {
      setState({
        status: "error",
        message: "Use your @gatech.edu email address."
      });
      return;
    }

    setState({
      status: "loading",
      message: "Sending your magic link..."
    });

    try {
      const supabase = createClient();
      const redirectTo = buildAppUrl("/auth/callback");
      const { error } = await supabase.auth.signInWithOtp({
        email: email.trim().toLowerCase(),
        options: {
          emailRedirectTo: redirectTo
        }
      });

      if (error) {
        throw error;
      }

      setState({
        status: "success",
        message: "Check your email for the sign-in link."
      });
    } catch (error) {
      setState({
        status: "error",
        message: error instanceof Error ? error.message : "Unable to send sign-in email."
      });
    }
  }

  return (
    <form className="stack" onSubmit={handleSubmit}>
      <div className="field-full">
        <label htmlFor="email">Georgia Tech email</label>
        <input
          id="email"
          className="input"
          type="email"
          placeholder="yourname@gatech.edu"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="email"
          required
        />
      </div>

      <button className="button" type="submit" disabled={state.status === "loading"}>
        {state.status === "loading" ? "Sending..." : "Send magic link"}
      </button>

      {state.message ? (
        <div className={`notice ${state.status === "error" ? "notice-error" : "notice-success"}`}>
          {state.message}
        </div>
      ) : null}
    </form>
  );
}
