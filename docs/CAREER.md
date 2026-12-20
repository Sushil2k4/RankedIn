# RankedIn 2.1 architecture

## Three journeys

The React application lazy loads Career Intelligence at `#/skill-gap`. Evaluation links pass business IDs and the same component supports all three experiences. The public `/demo` client sends GET requests only. Express mounts an isolated router with synthetic collections before its private router. Sample plans are deterministic illustrations assembled from reviewed templates. Public routes have no mutation, quota, saved library or Gemini handler.

Private users sign in with Clerk. Express checks the bearer session, issuer, authorized party, session ID and role. It uses the Supabase publishable key together with the caller's token. The string JWT subject supplies owner defaults. Policies enforce subject and issuer on every row. Neither the Express app nor its import utility needs an administrative database key.

## Setup and recovery

- GET `/api/setup` reports first run only for an empty account with no completed choice. This read has no side effects. Existing records suppress onboarding. Overview includes setup controls after onboarding.
- POST the same endpoint with `action` equal to `empty`, `load` or `remove` and the last observed integer `revision`. Removal also requires `confirm: true`. Express supplies the canonical profiles and jobs. Request-supplied records and owner IDs are ignored.
- The invoker-rights RPC locks the caller's setup row, compares revisions and commits both collections and the choice together. A retry returns current counts. A failed transaction leaves the previous state. Reload after a lost response. Existing business IDs win every conflict. A loaded set remains loaded after individual deletions, so retrying cannot resurrect them.
- The starter flag defaults to false. A database trigger clears it on every update, even if the edit is later reverted. Removal touches only flagged rows. Imported profiles and manual entries stay. To reinitialize after deletion, remove remaining samples first. Original production rows are never inferred from names, emails or IDs.
- Synthetic projects, contacts and Northstar Lab credentials are fictional. Sample email addresses use example.org. The demo and the atomic seed import share the same fixtures.

## Decision support

The shared evaluator trims and folds case for exact skill matching. Skill coverage contributes up to 70 points. Experience contributes up to 20, capped at the required years. Education contributes 10 when meeting the preference, 5 one tier below and 0 otherwise. Stable merge sort preserves insertion order on ties. Skill search builds an inverted index. A comparison URL fragment keeps only job and candidate IDs. Reopening it requires access and recomputes results. Treat business IDs and bookmark history as private.

The simulator adds only checked missing skills to a copy. Experience and education stay fixed. Model output and completion flags have no route to the evaluator or candidate update operations. Reviewers should check synonyms, missing evidence, job relevance, education assumptions and bias before any human decision. The engine omits personal characteristics from the calculation.

## Planning, grounding and storage

POST `/api/skill-gap?candidate_id=…&job_id=…` with `{"roadmap":true,"preferences":{"hours":5,"weeks":4}}`. Use `regenerate:true` for a fresh attempt. GET remains deterministic. The original `generate:true` course response uses the same structured planner. The learning budget selects up to six distinct focus topics from the actual missing skills in requirement order. Very short plans cover a subset. Gemini sequences those topics. Unrecognized focus labels use a local study guide. The model receives known skill labels, catalog metadata, indices and study choices. No free-form profile, job description, project notes, IDs, email, score or resume is needed. Resume parsing is a separate explicit action that transmits the submitted text.

The existing Google Gen AI SDK requests JSON from gemini-3.5-flash. The server validates references, gap order, weekly hours, length and text before use. Generated prose is rendered as text. Links always come from the catalog or an encoded YouTube search. No runtime URL fetcher or Google Search tool is enabled. A curated catalog limits both quota uncertainty and unsupported claims. Review [Gemini structured output](https://ai.google.dev/gemini-api/docs/structured-output) and [pricing](https://ai.google.dev/gemini-api/docs/pricing) before changing this decision.

Catalog destinations were checked on 2026-12-21 against provider pages and YouTube metadata. Difficulty is editorial. Free access refers to the linked learning material. Cloud labs, software, credentials and exams may carry separate charges. Verify current terms directly. Search results are explicitly unverified. To extend the catalog, review the provider page, classify the resource and cost, check the HTTPS URL and title, record the check date, then run the catalog tests. Never assign a verification date to a search.

Each learning_roadmaps row stores a private snapshot, preferences, match breakdown, references, progress and timestamps. The owner and UUID form its key. Source IDs are historical labels with no cascading foreign keys. A new record with a reused ID cannot replace a snapshot. Reopen through GET `/api/roadmaps/:id`. PATCH with completed IDs and updated_at to save or change progress. Stale edits return 409. DELETE removes that owner’s plan. GET `/api/roadmaps?offset=0` pages through saved summaries twelve at a time. Opening a saved plan never calls Gemini.

Successful drafts are reusable for 24 hours per owner and input fingerprint. Expired unsaved drafts are purged on the owner's next draft creation. This is lazy cleanup, not a retention deadline. Private PostgreSQL reservations limit attempts to 20 per subject per clock hour, 10 shared per minute and 100 shared per UTC day. A 45-second per-user lease bounds simultaneous roadmap generation. Limits are application ceilings, not a promise of provider availability or cost. Failures count. One attempt uses a 30-second roadmap or 35-second extraction timeout. A quota or schema error leaves deterministic evaluation available. A failed plan write returns an unsaved plan and a storage warning.

## Operations

Follow [deployment and recovery](SETUP.md). During offboarding remove only verified owner data from learning_roadmaps, workspace_setup, candidates and jobs. A database administrator should clear that subject's private.ai_usage and private.generation_leases. Shared budget buckets contain no user IDs. Clerk deletion alone does not remove database rows. Establish retention, backup, abuse monitoring and production identity mapping before processing real resumes.
