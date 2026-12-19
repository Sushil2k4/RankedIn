# Technical guide

## Application boundaries

React 19, TypeScript and Vite build the client. `src/main.tsx` switches between the public site and the workspace using hash links. Each of the ten workspace views loads as a separate module. Shared primitives in `src/ui.tsx` provide labeled selectors, counters, charts and feedback. `src/api.ts` encodes query parameters, cancels requests on navigation, ignores stale responses and offers retries for reads.

The landing page pairs Inter with Instrument Serif and uses locally bundled Latin font files. CSS custom properties define the palette and type treatments. The scene uses one WebGL points draw per frame, a seeded geometry buffer and a custom vertex shader for depth, displacement, cursor response and projection. Device pixel ratio is capped and reduced after sustained slow frames. Intersection and visibility observers pause work off screen. Touch and reduced-motion visitors can choose to enable the scene. Static WebP alternatives are derived from the same geometry. CSS view timelines, sticky layouts, SVG and IntersectionObserver drive the story without scroll interception.

Express routes live in `api/index.ts`. `server.ts` mounts Vite in development and serves built client files in production. `vercel.json` retains the original API rewrite and packaged data settings. The Python models and services are a separate implementation used by `app.py`.

## Request contracts

Paths below share the `/api/` prefix. POST bodies are JSON. The client models are in `src/types.ts`.

| Method and path | Input | Output |
| --- | --- | --- |
| GET candidates, GET jobs | None | Arrays of Candidate or Job |
| POST candidates | candidate_id, name, education, skills, experience, certifications | success, candidate |
| POST jobs | job_id, title, required_skills, minimum_experience, preferred_education | success, job |
| POST parse-resume | text | success, method, editable candidate. Saving is separate. |
| GET match | candidate_id, job_id | MatchDetails with component contributions |
| GET rank | job_id | RankedCandidate array. Also attempts a rankings.json snapshot. |
| GET search | Optional skill, min_exp, education_token | Filtered candidates |
| GET analytics | None | Counts, average experience and distributions |
| GET resume-score | candidate_id | Resume strength, sub-scores and suggestions |
| GET recommender | candidate_id | Jobs scored for this profile |
| GET skill-gap | candidate_id, job_id | Matched and missing skills, percentage and local resources |
| POST skill-gap | Same query, body `{"generate":true}` | courses array or a provider error. GET still works independently. |

The web form submits arrays of skills and certifications. The API also accepts semicolon-separated strings. IDs must be unique. The UI limits manually entered IDs to letters, digits, hyphens and underscores. Parsing accepts text with at least five characters after trimming, subject to Express's JSON limit. Submit only plain text for which processing is authorized. The fallback recognizes a limited dictionary, explicit years and some date ranges. It can miss skills or count overlapping experience more than once.

## Reading a score

- Skills earn 70 times the fraction of required entries matched after trimming and case normalization. No required skills yields 70.
- Experience earns up to 20 based on years divided by the minimum. A zero minimum yields 20.
- Education earns 10 for meeting or exceeding the preferred tier, 5 for one level below and 0 otherwise. Unrecognized degrees and unrestricted preferences map to the lowest tier.

The total is rounded to one decimal. Component values are independently rounded. The stable descending merge sort takes O(n log n) for n scored candidates and retains file order for ties. Job recommendations use the same match calculation. Resume strength separately caps skills at 40, experience at 30 and certifications and education at 15 each.

The search handler builds a skill-to-ID index for the request and performs a hash lookup. It filters the list and, when a minimum experience is requested, sorts by experience before binary search. Index construction, filtering and sorting are part of total request cost. The inherited max_exp query field is unused.

## Operations

Use the [setup guide](../README.md) for configuration. No browser bundle needs the Gemini key. Extraction can fall back to the local parser. The explicit course request sends missing skill names to the existing Gemini model and distinguishes unconfigured service (503) from unavailable output (502). Course titles are suggestions and require verification.

CSV files are read synchronously and rewritten on append. A failed save now returns an error. Filesystem persistence does not provide transactions or multi-user access control. Use synthetic profiles for testing and do not stage data changes. Setting the optional Express data directory does not change Python CLI paths.
