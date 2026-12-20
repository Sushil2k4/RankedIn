# RankedIn 2.1 — Talent review and Career Intelligence

RankedIn helps reviewers compare resumes against one set of job requirements. It shows how each score was calculated, where a profile falls short and what the candidate could study next.

The team won first place at the Samsung Innovation Campus final hackathon. RankedIn is an independent project.

## Explore RankedIn

| Experience | What you can do |
| --- | --- |
| Public demo | Rank 20 fictional profiles across 10 roles, compare profiles, search, inspect analytics and open illustrative roadmaps. No account or live AI calls. |
| Private starter | Make independent, editable copies of the same fixtures. Import resumes, create jobs and save learning plans. |
| Empty workspace | Start with your own records and load samples later from Overview. |

Try **Sky Reed → Backend Engineer**. Toggle missing skills in Career Intelligence and watch the projection change while experience and education stay fixed. Bookmark a two-person comparison to revisit it with current scores.

React and Vite render the interface and WebGL scenes. Express verifies Clerk sessions and forwards the signed identity to Supabase PostgreSQL. Row Level Security keeps private workspaces separate. An inverted skill index supports exact search. Stable merge sort orders matches using 70 points for skills, 20 for experience and 10 for education. The scorer uses declared qualifications only. It cannot evaluate work quality or make hiring decisions.

Gemini can organize weekly practice using a server-side catalog. The application calculates all scores, validates the plan and resolves external links. A deterministic study guide remains available when generation fails. Saved roadmaps preserve the original match, resource choices and progress, even after a profile changes.

See [architecture and privacy](docs/CAREER.md), [deployment](docs/SETUP.md) and [verification](docs/UPGRADE.md) for the current rollout status.

## Run locally

Use Node.js 22.12+ or a newer supported Node release and npm. Run these commands in the folder containing `package.json`.

```sh
npm ci
npm run dev
```

Open [the landing page](http://127.0.0.1:3000/) or [the workspace](http://127.0.0.1:3000/#/home). The Express server runs Vite middleware and the API together. Running Vite by itself will leave the API unavailable.

Select **Explore Demo** or open the [read-only demo](http://127.0.0.1:3000/demo#/home). Its 20 synthetic candidates and 10 jobs are independent of your accounts and need no keys. The private workspace requires Clerk and a migrated Supabase project.

## Connect the private workspace

Follow the [dashboard and deployment guide](docs/SETUP.md). In the repository root, copy `.env.example` to `.env` only if the file does not exist. Restart the server after editing. Keep credentials, test tokens and resumes out of Git.

| Setting | Scope and purpose |
| --- | --- |
| `VITE_CLERK_PUBLISHABLE_KEY` | Public Clerk development key, compiled into Vite |
| `CLERK_SECRET_KEY` | Server only, Clerk verification |
| `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` | Express connects to the existing Data API with the user's signed session |
| `APP_ORIGINS` | Server only, comma-separated exact origins for browser and session checks |
| `GEMINI_API_KEY` | Server only, optional for heuristic extraction and necessary for AI features |
| `HOST`, `PORT`, `DISABLE_HMR` | Local server and Vite settings |

The application does not use a Supabase secret, service role, database password or second login. For synthetic or legacy data see [import instructions](docs/SETUP.md#data-import).

## Try a complete review

1. Choose **Resume import**. Load the labeled sample, paste plain text, or drop one UTF-8 `.txt` file up to 100 KB. PDF and DOCX parsing are outside the current API. Check the extracted fields and save. Repeat with a different synthetic profile to compare two people.
2. Open **Job openings** and enter an ID, title, skills, experience minimum and education preference. Skills can be separated by commas, semicolons or newlines.
3. Choose **Rank candidates**. Search or filter by minimum score, open a row to see the evidence, and select two profiles for comparison. The rank always refers to the original result for that role.
4. **Career Intelligence** compares the current match with a hypothetical one. Choose a study budget, generate and save a plan, then mark resources and weekly milestones complete. **Job matches** reverses the question by scoring roles for one candidate.
5. Explore **Candidates**, **Skill search** and **Analytics**. Resume strength and pool readiness use different rubrics from job matching.

The landing page uses an original three-dimensional particle lattice. Move the pointer over it or change the figure with the arrow buttons. Touch and reduced-motion visitors start with a static projection and can opt into WebGL. The interactive public example uses synthetic records and makes no candidate requests.

## Build and verify

```sh
npm run lint
npm test
npm run build
npm run test:browser
npm start
```

The browser suite expects installed Google Chrome. Set `CHROME_CHANNEL=msedge` for an installed Edge channel. Set `SCREENSHOTS` to an existing absolute folder to retain synthetic captures. The suite serves the production public client and a separate temporary build with a simulated Clerk session, local PostgreSQL and no Gemini calls. `npm start` serves the built client and API. Run `node scripts/poster.mjs` only when regenerating the procedural WebP fallbacks.

The separate Python CLI remains available with `python -m pip install numpy pandas` and `python app.py`. It always reads and writes `data/` relative to its working directory.

The [earlier integration report](docs/READINESS.md) covers the previous release.

## Before using real records

Use synthetic data until you verify access control and define a retention and deletion policy. Gemini receives submitted text during configured extraction and receives recognized skill names, approved resource metadata and learning preferences for requested roadmaps. Obtain permission first. Review every extraction and recommendation. Scores should never be the sole basis for hiring. A Clerk account deletion does not automatically remove application data. See [security and operations](docs/DOCUMENTATION.md#operations).

## Team

- Sushil Kumar Mishra led full-stack architecture, API integration and storage synchronization.
- Achintya Dwivedi worked on Gemini integration, fallback parsing and interface features.
- Gautam Prasad Upadhyay designed the matching model, ranking, search and profile evaluation algorithms.

See the [technical guide](docs/DOCUMENTATION.md) and [redesign audit and verification notes](docs/REDESIGN.md).
