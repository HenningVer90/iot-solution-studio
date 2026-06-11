# Cloud Deployment Notes

## Recommended Temporary Stack
- Host: Vercel Hobby/Free for the Next.js app.
- Database: Supabase Postgres for users and saved projects.
- AI: OpenAI Responses API via `OPENAI_API_KEY` and `OPENAI_MODEL`.

## Why Supabase Is Required
Local development can write user and project data to `.data/users.json` and
`.data/saved-projects.json`. Cloud/serverless hosting should not rely on that
filesystem because deployments and function instances are ephemeral. The app now
uses Supabase automatically when these server environment variables are present:

```env
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
```

If those variables are absent, the app falls back to the local `.data` files.

## Supabase Setup
1. Open the Supabase project dashboard.
2. Go to SQL Editor.
3. Run the SQL in `supabase/schema.sql`.
4. Go to Project Settings -> API.
5. Copy the full Project URL into `SUPABASE_URL`, including every character in the project ref.
6. Copy the server-side service role or secret key into `SUPABASE_SERVICE_ROLE_KEY`.
7. Keep the service role key server-only. Never expose it in client components or commit it.

Supabase projects may show either a legacy JWT-style service role key beginning
with `eyJ...` or a newer secret key beginning with `sb_secret_...`. The app
supports both, but this value must stay server-only.

## Vercel Environment Variables
Add these in Vercel Project Settings -> Environment Variables:

```env
OPENAI_API_KEY=
OPENAI_MODEL=gpt-5.5
AUTH_SECRET=
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
```

Use a long random value for `AUTH_SECRET`.

## Verification Checklist
- `npm.cmd run typecheck`
- `npm.cmd run lint`
- `npm.cmd run build`
- Sign up on the deployed URL.
- Confirm the new user has free blueprint allowance.
- Generate a blueprint.
- Save a project.
- Refresh and confirm the saved project still appears.
- Log out and log back in.
- Confirm saved projects remain attached to the account.

## Troubleshooting
- If login shows a JSON or server-response error, first confirm `SUPABASE_URL` exactly matches the Supabase Project URL.
- If login or signup says Supabase configuration is unavailable, confirm `SUPABASE_SERVICE_ROLE_KEY` is a server secret/service-role key, not a publishable/anon key, and that it is not stored as a `NEXT_PUBLIC_` variable.
- If the Supabase project was created after April 2026, make sure `supabase/schema.sql` has been rerun so `service_role` has explicit Data API grants for `app_users` and `saved_projects`.
- If the database is empty, accounts created locally do not automatically exist in Supabase. Create a fresh cloud test account or migrate local `.data/users.json` deliberately.
