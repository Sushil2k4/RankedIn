# RankedIn 2.1 progress

Base 871ec6d on main. Work stays on feature/intelligent-onboarding-career-ai until reviewed.

- Audit complete. Clerk verifies the issuer, browser origin and session. PostgREST receives the user's token and the original tables enforce subject ownership. Private AI usage already has an hourly counter.
- Reuse the read-only demo router, ranking evaluator, search index, skill-gap route, lazy views and design tokens. The old gap page reports skill coverage separately from weighted match. Replace ungrounded course titles with catalog entries.
- Next steps include starter fixtures, additive migrations, onboarding, structured roadmaps, persistence, verification and a preview. No production promotion or credential rotation.
