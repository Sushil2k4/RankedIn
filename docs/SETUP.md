# RankedIn setup and release checklist

## Local development

Use Node 22.12 or later and npm. The registry checks for the locked Clerk React 6.22.4 and Express 2.1.112 packages required Node 20.9 or later. Supabase JS 2.120.1 requires Node 22 or later. The build and tests were run on Node 26.12.1. Keep the lockfile.

From the Git root containing package.json, run these PowerShell commands.

```powershell
npm.cmd ci
if (-not (Test-Path -LiteralPath .env)) { Copy-Item .env.example .env }
npm.cmd run dev
```

The public site and [demo](http://127.0.0.1:3000/demo#/home) work without keys. Use the same origin for the API and browser. Do not run Vite separately. For a port change, adjust PORT and APP_ORIGINS together. The Vite development server is for local use only.

## Connect the existing projects

1. Rotate any exposed credentials first. Replace the compromised Gemini and Clerk secret keys in their provider dashboards. Revoke the exposed Supabase secret after updating any other consumers. RankedIn never needs that privileged key. Do not copy secrets into chat, commits, screenshots or the browser console.
2. Open the existing **RankedIn** Clerk application, **Development**, application ID `app_3NjRn0DA5riCx10VqcXVhJF11gg`. Open [Supabase integration setup](https://dashboard.clerk.com/setup/supabase) and select **Activate Supabase integration** if inactive. Keep the authenticated role for signed-in users. Confirm the displayed domain is `picked-whale-1785.clerk.accounts.dev`. This is also the issuer host pinned by the API and SQL. If it differs, check the selected instance before applying SQL.
3. Open [third-party authentication](https://supabase.com/dashboard/project/jzaveggvqjlxwekavfia/auth/third-party) in the existing Supabase project. Under **Authentication → Sign In / Providers**, select **Add provider → Clerk**, paste the Clerk domain and save. Keep the Data API enabled for the public schema. Use default Clerk session tokens with the authenticated role claim. Do not configure a JWT template, Supabase login or Organizations. See [Clerk's setup guide](https://clerk.com/docs/guides/development/integrations/databases/supabase) and [Supabase's Clerk guide](https://supabase.com/docs/guides/auth/third-party/clerk).
4. In Clerk check the email address and password options under **User & authentication**. Email and Google were visible on the development widgets. If Google is desired and absent, use **SSO connections → Add connection → For all users → Google** following [Clerk's development instructions](https://clerk.com/docs/guides/configure/auth-strategies/social-connections/google). Do not change the production domain.
5. In the [Supabase SQL Editor](https://supabase.com/dashboard/project/jzaveggvqjlxwekavfia/sql/new) create a query, paste the entire [versioned migration](../supabase/migrations/202612200001_workspace.sql) and run once. This path uses the dashboard's migration privileges. No database connection string belongs in the application. The migration is one transaction. If existing objects conflict, inspect them before resolving the conflict. Do not drop tables or disable RLS. Apply future migrations in filename order, recording which files ran.
6. Verify both tables have RLS enabled, with a policy for the authenticated role, using the query below. An admin SQL session can bypass RLS, so also test two sessions through the app.

```sql
select t.tablename, t.rowsecurity, p.policyname, p.roles, p.cmd
from pg_tables t join pg_policies p using (schemaname, tablename)
where t.schemaname='public' and t.tablename in ('candidates','jobs');
```

7. Fill in the root `.env`. Use **Clerk → API keys** for `VITE_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` from the same development instance. Use [Supabase API keys](https://supabase.com/dashboard/project/jzaveggvqjlxwekavfia/settings/api-keys) for `SUPABASE_PUBLISHABLE_KEY` (the publishable key, beginning with sb_publishable_). Leave `SUPABASE_URL` at the existing project URL. Configure `GEMINI_API_KEY` for real AI calls. The template supplies the two local origins. Only the Clerk publishable key belongs in Vite. Restart the server and sign in again for refreshed claims.

## Verify before release

- Run `npm run lint`, `npm test`, `npm run build`, `npm run test:browser` and `npm start` with the dev server stopped. The automated local tests use PGlite, mock SDK transport, a test-only Clerk alias for private browser flows and synthetic Gemini responses. The main production build contains no such alias.
- After building with the development publishable key, stop the local server and free port 3000. Include http://127.0.0.1:3000 in APP_ORIGINS. With explicit permission run `npm run test:live -- --two-development-users`. Add `--gemini` to include a synthetic resume and a course request using your configured provider quota. This command creates two Clerk development users and signs in with one-time Clerk tickets in separate Chrome contexts. It verifies API and direct Supabase RLS isolation, restarts the API, compares rankings, checks deletion and exercises the sign-out menu. Clerk session tokens issued solely by the backend lack the browser origin and are unsuitable for testing the protected Express routes.
- The AI counter runs in disposable local PostgreSQL with the same migration. This avoids leaving private counter rows that user-scoped credentials cannot delete. No production authorization or quota setting changes. Cleanup uses Clerk development sessions scoped to the temporary users and verifies empty workspaces before deleting their accounts. If interrupted, review the synthetic users with the rankedin- prefix, +clerk_test suffix and rankedInRun private metadata. Remove only their LIVE1, LIVE2 and LIVEJ rows before deleting those users. Never run the live command as a deployment hook.
- Run `npm run audit:secrets` after building. It checks reachable Git blobs and commits, tracked files and build outputs for configured secret values and common credential formats, reporting only paths and object IDs. Use `npm audit` separately to check the dependency tree.
- In a clean browser open `/#/candidates`, sign up or sign in and confirm the original view returns. Use **Resume import → Load sample → Extract profile**. Check for the Gemini method, edit the name, save and confirm it under Candidates. Reload and restart Express. Check edit, duplicate rejection, skill search, ranking, comparison, analytics and learning options with two synthetic profiles and one role. Confirm the Gemini course request succeeds separately. Sign out via the avatar and verify private routes prompt for authentication. Use an independent session to check isolation. Check dashboard records without copying tokens into logs.
- A 401 means a session is missing, expired or rejected. For a 403 check exact APP_ORIGINS, issuer and the authenticated role. For 503 check the Data API, migration and environment. A [PGRST205](https://docs.postgrest.org/en/stable/references/errors.html) response from PostgREST means the requested table was not found. No user data is written locally on failure.

## Data import

`npm run import` validates both local CSV files offline. `npm run import -- --seed` selects the synthetic demo instead. Without `--apply` neither uploads records. Review counts, correct malformed data on a separate copy and preserve the originals. Legacy semicolon fields become arrays and the old None/null certification markers become empty lists. The old rankings snapshot is derived and remains untouched.

Obtain explicit approval for any personal records and specify one owner per reviewed dataset. Never import a mixed-ownership file. For an approved run set IMPORT_OWNER_ID and a fresh short-lived IMPORT_CLERK_TOKEN for that owner through a secure process environment. The token is the normal session token from Clerk getToken() on an authorized origin. Keep it out of command lines, output, Vite and deployment settings.

Run `npm run import -- --seed --apply` for synthetic records or `npm run import -- --apply` for approved legacy records. Clear both temporary variables immediately afterwards. Import proceeds in file order. Rows are inserted individually, so an interrupted import can be partial. Existing IDs are reported as conflicts and never overwritten. Compare saved records with source records, including conflicts. Resume with a fresh token if needed.

## Vercel

1. Use the existing Git repository root with the Vite preset and a supported Node version matching package.json. Set install command `npm ci`, build `npm run build`, output `dist`. The Express function is `api/index.ts`. Vercel routes /api/* to it and other application paths to index.html. The standalone server bundle lives in build/, outside the static output. No filesystem writes or direct database connections are required.
2. In project settings add the six non-local variables from the README table for the intended environment. Include exact HTTPS browser origins in APP_ORIGINS without paths, trailing slashes or wildcards. Give each preview a known origin. Never share production secrets with untrusted previews. Set the publishable key before building. Keep secrets server-only. Do not set HOST, PORT or import credentials on Vercel.
3. Deployment and production Clerk configuration require separate approval. Before a production release, configure the approved production domain and redirect origins in Clerk, connect its issuer to Supabase and update the pinned issuer in backend/auth.ts and both policy and quota checks through a reviewed migration. Plan ownership mapping because development and production Clerk identities differ. Do not accept two issuers against a shared subject namespace without a separate identity design.
4. After an approved preview, verify direct navigation to /sign-in, /sign-up and /demo, asset loading, an unauthenticated API 401, a demo GET and a denied demo POST. Repeat authenticated save, restart and isolation checks. Confirm no key or raw resume appears in assets or request logs. No deployment is part of this change.

Reference implementations are the [React quickstart](https://clerk.com/docs/react/getting-started/quickstart), [Express quickstart](https://clerk.com/docs/expressjs/getting-started/quickstart), [Clerk token verifier](https://clerk.com/docs/reference/backend/verify-token) and [Vercel function runtime guide](https://vercel.com/docs/functions/runtimes).
