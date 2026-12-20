# Integration log

- Baseline 4c8922e, clean feature/immersive-ui. React 19/Vite 6, Express 4 in api/index.ts, standalone Python CLI. The original synthetic API test passed with a writable temp directory. Pointing RANKEDIN_DATA_DIR at a regular file reproduced the exact HTTP 500 on a valid synthetic POST. Duplicates and missing fields returned 400 in the old handler. Gemini extraction does not write files.
- The save handler rewrote data/candidates.csv synchronously and caught all serialization and filesystem exceptions under one message. The Vercel function included data/** in its read-only bundle. Neither that path nor ephemeral scratch storage supports durable shared writes. No deployment logs were available to identify the particular exception.
- Configuration lives in .env at the repository root. No local credentials found during audit. Preserve the two six/five-column CSVs and derived rankings.json. Treat all legacy records as private pending review. No cloud import authorized.
