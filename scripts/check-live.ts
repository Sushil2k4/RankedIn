// Explicit opt-in only. Never included in npm test, the web client or a deployment build.
import { createClerkClient } from "@clerk/express";
import { existsSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { cleanup, runTests } from "./live-suite";
import { issuer } from "../backend/auth";

async function check() {
  const {
    CLERK_SECRET_KEY: secretKey,
    VITE_CLERK_PUBLISHABLE_KEY: publishableKey,
    SUPABASE_URL: url,
    SUPABASE_PUBLISHABLE_KEY: key,
  } = process.env;
  if (
    !process.argv.includes("--two-development-users") ||
    !existsSync("dist/index.html") ||
    (process.argv.includes("--gemini") && !process.env.GEMINI_API_KEY) ||
    !secretKey?.startsWith("sk_test_") ||
    !publishableKey?.startsWith("pk_test_") ||
    !key?.startsWith("sb_publishable_") ||
    url !== "https://jzaveggvqjlxwekavfia.supabase.co" ||
    "https://" + Buffer.from(publishableKey.slice(8), "base64").toString() !== issuer + "$"
  ) {
    throw Error();
  }
  const clerk = createClerkClient({ secretKey, publishableKey });
  const instance = await clerk.instance.get();
  const domains = await clerk.domains.list();
  if (
    instance.environmentType !== "development" ||
    !domains.data.some(
      (domain) => domain.frontendApiUrl === issuer || domain.frontendApiUrl === new URL(issuer).host,
    )
  ) {
    console.error("Confirm the development application before creating test users.");
    throw Error();
  }
  const users: string[] = [];
  const run = randomUUID();
  try {
    for (let i = 1; i <= 2; i++) {
      const user = await clerk.users.createUser({
        emailAddress: ["rankedin-" + run + "-" + i + "+clerk_test@example.com"],
        firstName: "Synthetic",
        lastName: "Reviewer",
        skipPasswordRequirement: true,
        privateMetadata: { rankedInRun: run },
      });
      users.push(user.id);
    }
    await runTests(clerk, users, process.argv.includes("--gemini"));
  } finally {
    await cleanup(clerk, users);
  }
}

check().catch(() => {
  console.error(
    "Live test stopped. Check the test stage, local port, browser and development configuration.",
  );
  process.exitCode = 1;
});
