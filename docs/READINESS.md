# Production readiness review

20 December 2026 • feature/supabase-clerk-integration

**Decision** — The private workspace is verified against the existing development services. Production release remains pending. The tests used a production Vite build served locally with Express. No domain, project, plan, schema, deployment or main branch changes were made during verification.

## Live results

| Area | Evidence |
| --- | --- |
| Authentication | Created two marked synthetic users in the existing Clerk development instance. Two isolated Chrome sessions signed in with [single-use Clerk tickets](https://clerk.com/docs/reference/backend-api/2026-08-20/tag/sign-in-tokens/post/sign_in_tokens). Express validated real browser JWTs. The profile menu signed out successfully and returning to a private page required sign-in. |
| Resume and persistence | Gemini extracted SQL and two years from synthetic text. The browser edited the reviewed name, saved the profile, found it in Candidates and reloaded it. Supabase preserved updates. A duplicate ID returned 409. |
| Jobs | A job created via the authenticated Express API was updated, fetched, used for scoring and deleted. Candidate and job lists were empty after deletion. |
| Ranking | SQL and React, four years and a master's preference produced 100 for a full match and 50 for a candidate with SQL, two years and a bachelor's degree. The partial score was 35 + 10 + 5. Both scores appeared side by side in Chrome. Restarting the Express listener and creating a new application instance preserved the ranking. |
| Derived views | Skill search returned the React profile. Analytics counted two profiles. The skill gap was React and the reverse job score was 50. The second user saw an empty workspace and could not request the first user's rank or skill gap. |
| Authorization | Anonymous Supabase reads of both tables returned 401 with database permission code 42501. Cross-user API edits and deletes returned 404. Direct authenticated Supabase select, update and delete operations on the other fixture's ID returned zero rows. The owner retained the original values. Both users could independently create records with the same business ID. |
| Recommendations | A live course request initially returned 502. A retry and a subsequent live run each produced four suggestions including React. Availability and course accuracy require independent review. |
| Cleanup | Checked both owners had zero candidates and jobs, revoked cleanup sessions, deleted both Clerk test accounts and confirmed they were absent. No legacy CSV data was uploaded. |

These results came from staged runs with the same two accounts. During the combined run the browser held an old job list after a direct API write. A fresh browser session loaded the persisted records and completed restart, comparison, deletion and sign-out checks. The reusable runner now reloads the workspace after external writes. The final combined command has not been repeated with a new pair of users.

## Local and simulated results

- Six automated suites passed using local PostgreSQL (PGlite), simulated identity claims, locally signed JWT fixtures, mock Supabase HTTP transport and mocked Gemini failures. They cover missing, expired, premature, malformed, modified, wrong-issuer and wrong-origin tokens, owner-field injection, access to derived views, role checks, input limits, error redaction, quotas, stable ties and provider retry.
- Headless Chrome passed the production landing page and synthetic demo, plus a separate build with simulated Clerk and local PostgreSQL for private work. Tests exercised import, forms, comparison, error recovery, mobile layouts to 320 px, reduced motion, accessibility checks and WebGL fallback.
- Type checking and the production build passed. The legacy CSV dry run validated 22 candidates and five jobs. The synthetic seed dry run validated eight records.
- During live AI calls only the private quota counter ran in isolated PostgreSQL using the checked-in migration. The user-scoped database client cannot remove private usage rows. This avoided leaving records behind or granting privileged access. The hosted quota RPC and the entire production AI path with that RPC remain unverified.

## Security findings and fixes

- The API rejected backend-issued Clerk sessions lacking the authorized browser party. The live runner now uses browser sessions and leaves the verifier intact. See [Clerk verification options](https://clerk.com/docs/reference/backend/verify-token) and [Supabase third-party authentication](https://supabase.com/docs/guides/auth/third-party/clerk).
- Sign-out could race the app's sign-in redirect and leave the session active. The workspace now unmounts and lets Clerk complete sign-out. Repeated browser checks passed after the change.
- Each Gemini operation now has one provider attempt with a 35-second timeout. Course errors distinguish quota exhaustion and provider unavailability. Error responses exclude prompt text and provider details. The first 502's exact upstream cause was not established.
- The full npm dependency audit reported zero known vulnerabilities. The redacted scan found no matching secrets in reachable Git objects, tracked files or client and server build outputs. The local environment is ignored. Only the Clerk publishable key is referenced through Vite. The scanner uses exact configured secret values and selected credential patterns. It cannot establish that every possible secret is absent.
- The authorization review used controlled access checks on synthetic records, plus local negative tests. No unrestricted penetration test or compliance certification was performed. App code does not log raw resumes. Deployment logs and external provider retention were outside the scope of local verification.

## Release conditions

1. Obtain approval before configuring the Clerk production domain, production issuer mapping, Supabase trust, Vercel secrets or deployment. Validate the deployed origins, rewrites, storage permissions and sign-out flow with synthetic accounts.
2. Test the actual email registration, password and Google OAuth flows, user-profile editing and hosted quota RPC. Account creation through Clerk's backend and ticket-based login did not exercise these UI paths.
3. Set provider budgets and platform traffic limits. Minute limits are per process. Verify data retention, backups and account offboarding before accepting private resumes. Clerk deletion alone does not purge database rows. Short-lived JWTs may remain valid until expiration.
4. Review legacy files separately before redistribution. See [setup and deployment](SETUP.md) and [architecture](DOCUMENTATION.md) for operational details.
