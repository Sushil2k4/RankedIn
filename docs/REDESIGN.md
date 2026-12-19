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

## Implementation

The existing GitHub branch was cloned separately from the ZIP, with all work based on 01e384e. The original history, Python implementation and tracked datasets were left intact.

- A custom three-bar mark, warm graphite surfaces, electric orange and locally hosted type connect the public site to the workspace. Montfort's layered scroll composition was inspected in Chrome. The Usta site was readable via web text extraction but refused the direct browser connection, so its animation was not evaluated.
- The public sequence introduces the screening problem, six steps, weighting controls, a working synthetic leaderboard, the team award and a workspace link. WebGL uses a seeded bank of 81,000+ points on desktop. The static alternative is generated from the same projection. Low-motion and coarse-pointer devices opt in to live rendering.
- Ten lazy workspace routes cover overview, import, candidates, structured jobs, ranking and comparison, indexed search, analytics, learning, role matching and engine details. Detailed setup and endpoint contracts are in the [technical guide](DOCUMENTATION.md).
- The API retains the match formula and stable sort. CSV handling now preserves apostrophes and escaped quotes. Save errors surface in the UI. Offline parsing recognizes four-digit date ranges and leaves missing degrees unknown. Course generation is a new opt-in POST on the existing skill-gap path. An ignored optional data directory separates new Express work from the tracked files.
- Fontsource packages supply Inter Variable and Instrument Serif. Native CSS, SVG, WebGL and small React utilities replace the previous Motion and Tailwind stack. React declarations restore type checking. Playwright Core and axe are development-only. Compatible dependency patches brought the npm audit report to zero known vulnerabilities at verification time.

## Verification

Tested on Windows with Node 26.12.1 and npm 11.20.0. The final Vite client entry measured 68.31 kB gzip, compared with 124.61 kB for the previous all-in-one entry. The lazy WebGL renderer measured 2.44 kB gzip. Other split modules, images, styles and fonts load separately.

The initial mobile Lighthouse performance score was 70. Drawing the fallback on the main thread and starting WebGL on touch devices contributed to high blocking time. Pre-rendering the projection and moving touch playback behind a user action reduced total blocking time from 1,510 ms to 140 ms on the second run. That run scored 93 for performance and 100 for accessibility, best practices and SEO. These are local lab measurements and do not demonstrate a hardware frame rate or guarantee field performance.

The clean install, TypeScript check, API suite, production build and Chrome suite passed. Development and production server smoke tests also passed. The final Lighthouse 13.9.1 mobile run against a local static production build repeated 93/100/100/100 with FCP 2.0 s, LCP 2.9 s, TBT 0 ms and CLS 0.003. Image delivery and resource discovery are still improvement opportunities. Live provider access and physical touch devices were outside this run.

Chrome verification used temporary profiles with Gemini disabled. The browser test covers the public controls, keyboard skip link, scroll navigation, invalid file rejection, drag and drop, profile editing, manual entry, structured job creation, weighted scores, comparison, catalog fallback, indexed search, analytics, browser history, injected API failure and retry, a disabled WebGL context and reduced motion. axe scans the landing, import, ranking, learning, overview and mobile landing states against WCAG 2.0/2.1 A and AA rules. Automated scans are not a complete manual accessibility assessment.

The first pass exposed an unavailable font path, a collision between typography and the scene, a duplicate file control, overbroad SVG styling on the overview and insufficient contrast in the light section. Follow-up passes corrected those defects, widened compact filters and checked 1440×900, 820×1080, 390×844 and 320×650 layouts. A separate in-memory Python check exercised scoring, ties, indexed lookup and analytics.

## Limits

A live Gemini success response was not tested. No key was supplied. Read-only filesystems cannot persist edits, ranking snapshots are best effort and the existing service has no authentication or concurrent write protection. The parser supports plain text. Course recommendations and extracted facts need human review. No merge, deployment or release was performed.

## File inventory

Changes relative to the original tree at 01e384e.

### Added

- `docs/REDESIGN.md`
- `public/layers-1100.webp`
- `public/layers-640.webp`
- `public/mark.svg`
- `scripts/poster.mjs`
- `src/Brand.tsx`
- `src/api.ts`
- `src/base.css`
- `src/components/Leaderboard.tsx`
- `src/components/People.tsx`
- `src/components/ProfileForm.tsx`
- `src/components/leaderboard.css`
- `src/components/overview.css`
- `src/components/upload.css`
- `src/landing/Landing.tsx`
- `src/landing/Showcase.tsx`
- `src/landing/Story.tsx`
- `src/landing/landing.css`
- `src/landing/story.css`
- `src/scene/Scene.tsx`
- `src/scene/field.ts`
- `src/scene/renderer.ts`
- `src/scene/scene.css`
- `src/ui.tsx`
- `src/workspace.css`
- `tests/api.test.ts`
- `tests/browser.test.ts`

### Modified

- `.env.example`
- `.gitignore`
- `README.md`
- `api/index.ts`
- `docs/DOCUMENTATION.md`
- `docs/README.md`
- `index.html`
- `metadata.json`
- `package-lock.json`
- `package.json`
- `server.ts`
- `src/App.tsx`
- `src/components/AboutView.tsx`
- `src/components/AnalyticsView.tsx`
- `src/components/CandidatesView.tsx`
- `src/components/HomeView.tsx`
- `src/components/JobsView.tsx`
- `src/components/RankingView.tsx`
- `src/components/RecommendationsView.tsx`
- `src/components/SearchView.tsx`
- `src/components/SkillGapView.tsx`
- `src/components/UploadView.tsx`
- `src/main.tsx`
- `vite.config.ts`

### Removed

- `src/assets/styles.css`
- `src/index.css`
