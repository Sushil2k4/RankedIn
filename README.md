# RankedIn — Intelligence in Motion

RankedIn helps reviewers compare resumes against one set of job requirements. It shows how each score was calculated, where a profile falls short and what the candidate could study next.

The team won first place at the Samsung Innovation Campus final hackathon. RankedIn is an independent project.

## Run locally

Use Node.js 22.12+ or a newer supported Node release and npm. Run these commands in the folder containing `package.json`.

```sh
npm ci
npm run dev
```

Open [the landing page](http://127.0.0.1:3000/) or [the workspace](http://127.0.0.1:3000/#/home). The Express server runs Vite middleware and the API together. Running Vite by itself will leave the API unavailable.

**Data choice** — Without an override the app uses the repository's original `data/` directory. For a fresh, ignored dataset, copy `.env.example` to `.env` before starting. On PowerShell use `Copy-Item .env.example .env` if you don't already have an environment file. Keep real candidate information out of Git. Ranking a role updates a snapshot even when you don't add records.

| Setting | Behavior |
| --- | --- |
| `GEMINI_API_KEY` | Optional, server only. Enables remote text extraction and on-demand course generation. Leave blank for offline operation. |
| `RANKEDIN_DATA_DIR` | Optional Express storage directory. The example uses `.local-data`. Omit to share `data/` with the Python CLI. |
| `HOST` and `PORT` | Default to `127.0.0.1` and `3000`. |
| `DISABLE_HMR` | Set to `true` to disable development hot reload. |

## Try a complete review

1. Choose **Resume import**. Load the labeled sample, paste plain text, or drop one UTF-8 `.txt` file up to 100 KB. PDF and DOCX parsing are outside the current API. Check the extracted fields and save. Repeat with a different synthetic profile to compare two people.
2. Open **Job openings** and enter an ID, title, skills, experience minimum and education preference. Skills can be separated by commas, semicolons or newlines.
3. Choose **Rank candidates**. Search or filter by minimum score, open a row to see the evidence, and select two profiles for comparison. The rank always refers to the original result for that role.
4. **Skill gaps** lists the local learning catalog. The optional Gemini request sends only missing skill labels. **Job matches** reverses the question by scoring roles for one candidate.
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

The browser suite expects installed Google Chrome. Set `CHROME_CHANNEL=msedge` for an installed Edge channel. Set `SCREENSHOTS` to an existing absolute folder to retain synthetic captures. Tests run against isolated temporary storage with the provider key removed. `npm start` serves the built client and API. Run `node scripts/poster.mjs` only when regenerating the procedural WebP fallbacks.

The separate Python CLI remains available with `python -m pip install numpy pandas` and `python app.py`. It always reads and writes `data/` relative to its working directory.

## Before using real records

Keep this app on a trusted local machine. The inherited Express API has no sign-in, tenant isolation or provider quota controls. CSV storage needs a writable filesystem and a single writer. A read-only or ephemeral serverless runtime cannot provide durable edits. Add access controls, durable storage, retention rules and appropriate provider consent before processing private records or sharing a hosted instance. With a key configured, extraction sends the submitted resume text to Gemini. Verify every extracted fact and course suggestion. Scores are review aids and should never be the sole basis for a hiring decision.

## Team

- Sushil Kumar Mishra led full-stack architecture, API integration and storage synchronization.
- Achintya Dwivedi worked on Gemini integration, fallback parsing and interface features.
- Gautam Prasad Upadhyay designed the matching model, ranking, search and profile evaluation algorithms.

See the [technical guide](docs/DOCUMENTATION.md) and [redesign audit and verification notes](docs/REDESIGN.md).
