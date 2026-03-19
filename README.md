# BMED Sub Board

A GitHub-ready Next.js app for BMED 1000 TAs at Georgia Tech to request substitute coverage, notify the TA team by email, and let another TA claim the shift.

## Stack

- Next.js App Router
- Supabase Auth + Postgres
- Resend for email notifications
- Vercel for deployment

## Why this architecture

- `@gatech.edu` email magic links are simple for course staff and avoid password management.
- Email is the right first notification channel because every TA already has it and it leaves a record.
- The dashboard becomes the system of record for whether a shift is still open, covered, or cancelled.
- GitHub holds the code; Vercel hosts the live app.

## Features in this repo

- Georgia Tech email login
- Dashboard for open and covered requests
- Form to create a substitute request
- Request detail page with claim and cancel actions
- Optional email notifications on request creation, claim, and cancellation
- Supabase SQL schema with starter RLS policies

## Project structure

```text
bmed-sub-board/
  app/
  components/
  lib/
  supabase/
  .env.example
  package.json
  README.md
```

## Local setup

1. Create a Supabase project.
2. In the Supabase SQL editor, run [`supabase/schema.sql`](/Users/joonghosohn/Documents/Codex%20Usage/bmed-sub-board/supabase/schema.sql).
3. In Supabase Auth, enable email sign-in.
4. Copy `.env.example` to `.env.local`.
5. Fill in:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_APP_URL`
   - `RESEND_API_KEY`
   - `NOTIFICATION_FROM_EMAIL`
6. Install dependencies with `npm install`.
7. Run `npm run dev`.

## Supabase setup notes

- The app auto-creates a `profiles` row the first time a user signs in.
- All users default to role `ta`.
- If you want head TA or instructor permissions, update the row in `profiles.role` manually in Supabase.
- The SQL in this repo is a solid starter, but if you scale the app beyond a course-sized team, tighten the update policies further or move claim/cancel writes behind RPC functions.

## Resend setup notes

- If `RESEND_API_KEY` or `NOTIFICATION_FROM_EMAIL` is missing, the app still works.
- In that case, request creation and claiming still update the dashboard, but emails are skipped and logged as skipped.

## Suggested deployment

1. Push this folder to a new GitHub repository.
2. Import the repo into Vercel.
3. Add the same environment variables in Vercel.
4. Set the production app URL as `NEXT_PUBLIC_APP_URL`.
5. Update Supabase redirect URLs to include:
   - `http://localhost:3000/auth/callback`
   - your production `/auth/callback` URL

## Operational recommendation

- Use email as the primary alert mechanism.
- Treat the dashboard as the final source of truth.
- Add push notifications only if the TA team consistently misses email.
