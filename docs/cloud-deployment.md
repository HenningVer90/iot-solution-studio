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
5. Copy the Project URL into `SUPABASE_URL`.
6. Copy the service role key into `SUPABASE_SERVICE_ROLE_KEY`.
7. Keep the service role key server-only. Never expose it in client components or commit it.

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
