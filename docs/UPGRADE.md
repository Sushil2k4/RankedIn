# RankedIn 2.1 progress

Base 871ec6d on main. Work stays on feature/intelligent-onboarding-career-ai until reviewed.

- Audit complete. Clerk verifies the issuer, browser origin and session. PostgREST receives the user's token and the original tables enforce subject ownership. Private AI usage already has an hourly counter.
- Reuse the read-only demo router, ranking evaluator, search index, skill-gap route, lazy views and design tokens. The old gap page reports skill coverage separately from weighted match. Replace ungrounded course titles with catalog entries.
- Shared fixtures, five additive migrations, onboarding, Career Intelligence, private saved plans and quota enforcement are on the feature branch. The original production database schema has not been modified by this work.
- Local PostgreSQL, API and Chrome flows passed, including progress after reload. Live development Clerk sign-in, Supabase candidate/job isolation and Gemini extraction and planning passed using temporary accounts. Both accounts and test rows were removed. New roadmap tables and counters were local during this test.
- Release gate remains the five migrations and a repeat live run without `--baseline`. Verify protected preview requests, complete release notes and open the PR for review. No merge, production release or credential rotation.
