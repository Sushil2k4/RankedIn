# Intelligence in Motion

## Baseline · 01e384e

The downloaded tree matched the existing feature/immersive-ui branch. GitHub associated the configured author email with Sushil2k4 on a prior commit. The original build passed, type checking reported eight JSX key errors and read-only Express checks returned 22 profiles and five jobs. No test script existed.

React 19 mounted ten state-selected views under App. Vite middleware and Express share server.ts. Vercel maps /api/* to api/index.ts. The separate Python CLI uses src/models and src/services. Both read data/*.csv and write rankings.json. The browser sends JSON, including plain text for parsing. It never calls the model directly.

- GET and POST /api/candidates and /api/jobs read and append records. Save failures were swallowed. Quotes and apostrophes could corrupt rows.
- POST /api/parse-resume takes text and returns method and candidate. Gemini is optional. The regex fallback could infer an absent degree and misread date ranges.
- GET /api/match and /api/rank weight exact skill coverage, capped experience and education at 70/20/10. Stable descending merge sort preserves input order for ties. Ranking writes a snapshot. No separate comparison UI existed.
- GET /api/search builds an inverted index for exact skill searches, filters education and uses a binary lower bound on experience. The declared max_exp was unused.
- GET /api/recommender scores jobs. /api/skill-gap returns catalog suggestions. /api/resume-score uses a separate profile rubric. /api/analytics aggregates pool distributions.
- GEMINI_API_KEY is optional and server-only. APP_URL in the example was unused. There is no authentication or durable serverless write layer.

## Work log

Audit and baseline complete. Next milestones are typed foundations, the public experience, workspace workflows, synthetic integration checks and browser refinement. See the feature branch history for individual changes.
