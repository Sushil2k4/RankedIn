# Technical guide

## Application boundaries

React 19, TypeScript and Vite build the client. `src/main.tsx` switches between the public site and the workspace using hash links. Each of the ten workspace views loads as a separate module. Shared primitives in `src/ui.tsx` provide labeled selectors, counters, charts and feedback. `src/api.ts` encodes query parameters, cancels requests on navigation, ignores stale responses and offers retries for reads.

The landing page pairs Inter with Instrument Serif and uses locally bundled Latin font files. CSS custom properties define the palette and type treatments. The scene uses one WebGL points draw per frame, a seeded geometry buffer and a custom vertex shader for depth, displacement, cursor response and projection. Device pixel ratio is capped and reduced after sustained slow frames. Intersection and visibility observers pause work off screen. Touch and reduced-motion visitors can choose to enable the scene. Static WebP alternatives are derived from the same geometry. CSS view timelines, sticky layouts, SVG and IntersectionObserver drive the story without scroll interception.

Express routes live in `api/index.ts`. `server.ts` mounts Vite in development and serves built client files in production. `vercel.json` routes API calls to the Express function and application paths back to the SPA. The Python models and services are a separate implementation used by `app.py`.

## Request contracts

Paths below share the `/api/` prefix. Private calls require a Bearer session. POST and PUT bodies are JSON. The read-only /api/demo/ prefix exposes only GET handlers and synthetic data. The client models are in `src/types.ts`.

| Method and path | Input | Output |
| --- | --- | --- |
| GET candidates, GET jobs | None | Arrays of Candidate or Job |
| POST candidates | candidate_id, name, education, skills, experience, certifications | success, candidate |
| POST jobs | job_id, title, required_skills, minimum_experience, preferred_education | success, job |
| PUT candidates/:id, PUT jobs/:id | Full replacement fields with unchanged ID | success and the updated record |
| DELETE candidates/:id, DELETE jobs/:id | ID in path | success after a confirmed deletion |
| POST parse-resume | text | success, method, editable candidate. Saving is separate. |
| GET match | candidate_id, job_id | MatchDetails with component contributions |
| GET rank | job_id | RankedCandidate array. |
| GET search | Optional skill, min_exp, max_exp, education_token | Filtered candidates |
| GET analytics | None | Counts, average experience and distributions |
| GET resume-score | candidate_id | Resume strength, sub-scores and suggestions |
| GET recommender | candidate_id | Jobs scored for this profile |
| GET skill-gap | candidate_id, job_id | Matched and missing skills, percentage and local resources |
| POST skill-gap | Same query, body `{"generate":true}` | courses array or a provider error. GET still works independently. |

The web form submits arrays of skills and certifications. The editor splits comma and semicolon lists before submission. IDs must be unique per owner and type, up to 64 characters. The UI limits manually entered IDs to letters, digits, hyphens and underscores. Parsing accepts text with at least five characters after trimming, subject to Express's JSON limit. Submit only plain text for which processing is authorized. The fallback recognizes a limited dictionary, explicit years and some date ranges. It can miss skills or count overlapping experience more than once.

## Reading a score

- Skills earn 70 times the fraction of required entries matched after trimming and case normalization. No required skills yields 70.
- Experience earns up to 20 based on years divided by the minimum. A zero minimum yields 20.
- Education earns 10 for meeting or exceeding the preferred tier, 5 for one level below and 0 otherwise. Unrecognized degrees and unrestricted preferences map to the lowest tier.

The total is rounded to one decimal. Component values are independently rounded. The stable descending merge sort takes O(n log n) for n scored candidates and retains insertion order for ties. Job recommendations use the same match calculation. Resume strength separately caps skills at 40, experience at 30 and certifications and education at 15 each.

The search handler builds a skill-to-ID index for the request and performs a hash lookup. It filters the list and, when a minimum experience is requested, sorts by experience before binary search. Index construction, filtering and sorting are part of total request cost. An optional maximum applies an inclusive upper bound.

## Operations

Use the [setup guide](../README.md) for configuration. No browser bundle needs the Gemini key. Extraction can fall back to the local parser. The explicit course request sends missing skill names to the existing Gemini model and distinguishes unconfigured service (503) from unavailable output (502). Course titles are suggestions and require verification.

### Request and ownership boundaries

1. The landing page loads the animation without Clerk. The demo requests only a separate, synthetic GET router. Direct private links load the Clerk provider, with the selected hash restored after sign-in. Changing sessions remounts the workspace. The browser obtains a session per call and retries one 401 with a refreshed token.
2. Express checks the exact origin when supplied, sends no cross-origin grants, accepts a bearer token independently of cookies and sets private no-store responses. The official Clerk verifier checks the signature, timestamps, issuer and authorized parties. A session ID, string subject and authenticated role are required. The user cannot set the owner in a request body.
3. Each request has its own Supabase client with a publishable key and accessToken callback. PostgREST verifies the same signed token. The SQL policy checks both the issuer and the string subject from auth.jwt(). No auth.users UUID is involved. Insert defaults derive the owner and column grants prevent writing it. The owner and business ID form a primary key. There is no duplicated profile table or foreign key to an external Clerk system.
4. Bounded ordered PostgreSQL arrays store skills, requirements and certifications. They have no separate lifecycle and are validated and replaced atomically with the parent. Deleting the row removes its labels. There are no orphan child records. Unique owner and identity-position indexes support deterministic keyset reads. The repository reads up to 500 rows per page. Rankings and analytics operate on the full workspace in memory, so very large workspaces will need additional sizing and response limits. Comparisons live in the ranking view. Derived rankings are recomputed to avoid stale snapshots.
5. Responses use 201 for creates, 409 for duplicate IDs, 400 for invalid fields, 401 for rejected sessions, 403 for denied access, 404 for absent or unowned records, 413 for excessive input and 429 for quota limits. Storage failures return safe errors. There is no CSV fallback. A timed-out mutation may have committed. Refresh before resubmitting.

### Safeguards and remaining work

- Per-instance limits are 180 authenticated requests and six AI POSTs per minute per subject. A separate atomic SQL counter reserves up to 20 provider attempts per subject per clock hour across serverless instances. Its narrowly granted function updates only the signed subject's counter. Failures count. Automatic Gemini retries are disabled to keep each reservation bounded. A user can retry explicitly. Local rate counters reset on cold starts. Configure platform traffic controls and provider budgets before public production traffic.
- The app stores reviewed fields only. Avoid logging bodies, query strings, authorization headers and SDK errors in downstream tooling. Use opaque IDs. Limit access to the dashboard and backups. The historical Python CLI and tracked legacy files are outside the private app. Review their privacy separately before any redistribution.
- Before removing a Clerk account, delete the user's rows and have a database administrator purge the corresponding private.ai_usage counter. Define a verified offboarding procedure before real use. Never reassign rows from request-supplied identifiers.
- The service relies on short-lived Clerk JWT validation. During sign-out the private view unmounts and Clerk completes navigation. The app only forces the sign-in redirect on initial signed-out entry. Session revocation may take effect only after token expiry. No production Clerk domain has been configured.
