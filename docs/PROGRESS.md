# Integration log

- Baseline 4c8922e, clean feature/immersive-ui. React 19/Vite 6, Express 4 in api/index.ts, standalone Python CLI. The original synthetic API test passed with a writable temp directory. Pointing RANKEDIN_DATA_DIR at a regular file reproduced the exact HTTP 500 on a valid synthetic POST. Duplicates and missing fields returned 400 in the old handler. Gemini extraction does not write files.
- The save handler rewrote data/candidates.csv synchronously and caught all serialization and filesystem exceptions under one message. The Vercel function included data/** in its read-only bundle. Neither that path nor ephemeral scratch storage supports durable shared writes. No deployment logs were available to identify the particular exception.
- Configuration lives in .env at the repository root. No local credentials found during audit. Preserve the two six/five-column CSVs and derived rankings.json. Treat all legacy records as private pending review. No cloud import authorized.

- Implemented migration and RLS, request-scoped Supabase SDK, authenticated API, CRUD and synthetic demo. No server-side CSV path remains. Production output separates browser and server bundles.
- Six tests passed with PGlite, Clerk SDK signature fixtures, mocked Supabase HTTP and mocked Gemini. Chrome passed the demo and temporary test build. Real development widgets displayed Google and email on desktop and mobile. No sign-up was submitted.
- The initial anonymous zero-row Supabase checks returned HTTP 404 PGRST205 on both collections, confirmed again after implementation. An ignored .env template is ready at the Git root. Await dashboard activation, SQL migration and rotated local credentials. Two synthetic development users plus cleanup are authorized for the live isolation test. No deployment, merge, real-data import or production domain changes.

## Verification detail

| Check | Result |
| --- | --- |
| npm run lint and npm run build | Passed on Node 26.12.1 |
| npm test | Six passed. Local database roles and claims, scoped HTTP requests, CRUD, original 100/50/50 ranking and 35/10/5 breakdown, expired JWT rejection, provider quota and mock extraction |
| Chrome | Production landing and demo, synthetic private test build, resume review, two profiles, jobs, comparisons, analytics, gaps, retry, reduced motion, mobile widths down to 320 px, WebGL and fallback |
| Clerk development frontend | Sign-in and registration widgets loaded from the existing instance. No submitted form, active user session, profile change or sign-out verified |
| CSV validation | 22 candidates and 5 jobs passed dry run. Eight synthetic seed records. No uploads |
| npm audit --omit=dev | Zero known production dependency vulnerabilities reported at audit time |
| Local production process | Landing, demo and auth SPA routes returned HTML. Demo rankings returned JSON. Private lists returned 401. Server bundle and CSV URLs returned the SPA shell. No server secret markers in client JS |
| Cloud | Live Supabase CRUD, cross-user isolation, Gemini calls and Vercel deployment remain unverified |

## Implementation commits

- a9c1335 documented the storage failure and installed SDKs.
- b65864c introduced the migration, RLS policies and quota.
- 9f6a5f1 implemented scoped database access and validation.
- a8d5a05 connected Express authentication and the ranking workflows.
- b074dc2 added the private Clerk experience.
- 044ee45 added record management and upload validation.
- 7343e00 connected public demo navigation.
- 512dbca added validated imports.
- 1007f0d added production demo and simulated private browser coverage.
- 0db450d fixed auth typography after checking the live widgets.
- ba64241 added verification, restart and AI tests.
- 992584b added the explicit live test runner.
- 4b9c641 hardened function imports and request limits.
- d25bdbe formatted changed components and tests.
- 138938c synchronized the browser test with navigation. The final full Chrome run passed.
