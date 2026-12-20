# RankedIn 2.1 verification and release gate

The feature branch started at main 871ec6d. No production promotion, account migration or credential rotation is included. Use [the rollout runbook](SETUP.md#database-rollout-for-21) before merging. The original production data remains in its owner-scoped tables.

## Checks run on December 21, 2026

| Environment | Evidence |
| --- | --- |
| Unit and mock tests | The 12 tests in `npm test` include local integration, simulated JWTs, mocked Supabase transport and mocked Gemini. Assertions cover 70/20/10 scoring, ties, ranking, projections, search, malformed outlines, catalog coverage, prompt minimization, unauthorized requests and quotas. |
| Local PostgreSQL | PGlite ran the original migration and all five additions. A forced failure at the final role rolled back the seed. Overlapping HTTP submissions added exactly 20 profiles and 10 jobs. The adapter serializes transactions, so contention across separate hosted database connections still needs verification. Tests also exercised empty setup, conflicting IDs, protected edits, snapshots after source deletion, ownership, stale progress and global reservations. |
| Chrome with local server | Production public build plus a second build with simulated Clerk and local SQL. Tested landing, WebGL controls and fallback, reduced motion, read-only demo, comparison reload, sample setup and removal, import, record operations, offline planning, saving, marking milestones and resources, reopening, deletion, accessibility and responsive layouts down to 320px. |
| Live development Clerk and Supabase | Two synthetic development users signed in via one-time tickets in separate Chrome sessions against local Express. Candidate and job creation, update, deletion, duplicate rejection, API and direct RLS isolation, equal IDs across owners, ranking 100/50, comparison, restart persistence and sign-out passed. Both accounts and all test rows were confirmed removed. |
| Live Gemini | The existing model extracted a synthetic text resume and produced a validated two-week React plan. Save, progress, isolation and deletion used local SQL in the `--baseline` run. The shared limits also ran locally. |
| Protected Vercel preview | [Public demo on the protected preview](https://ranked-j1e9inmtk-sushil2k4s-projects.vercel.app/demo#/skill-gap) passed at ab6b602. Build logs succeeded. Browser testing identified a preview cookie issue and a missing ESM extension in function logs. After fixes, demo GETs and Career Intelligence loaded, the page fit 360px, and both Clerk forms mounted. A third temporary Clerk user signed in and read candidate and job lists. That account was removed. Setup and library returned 503 because the hosted additions were unavailable. |
| Supply chain and build | Type check, Vite and server builds, native ESM import, 30-row synthetic dry run, npm dependency audit and the redacted repository/history/build scan passed. Scans cannot rule out every exposure. |

## Before merging

1. Confirm the baseline and apply migrations 202612210001 through 202612210005 to the existing Supabase project. Recheck RLS, indexes, grants and schema cache. Run the live suite without `--baseline`.
2. Verify the hosted quota RPC using an approved test owner with an administrator available for private counter cleanup. Confirm concurrent hosted initialization and saved progress after a fresh sign-in on the protected preview. Email registration, OAuth and password login were not completed end to end.
3. Review data retention and offboarding for snapshots. The application stores no raw resume file. Historical legacy data needs separate privacy review. The pinned Clerk development issuer needs an explicit production identity plan.
4. Credential rotation was deferred by the owner. Obtain approval to rotate previously exposed Clerk and Gemini secrets and revoke any exposed Supabase secret. Update dependent environments and repeat authentication checks. No new privileged database key is required.
5. Review the PR, retain the individual commits with a standard merge commit and obtain separate approval for production deployment.
