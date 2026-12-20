// Explicit opt-in only. Never included in npm test, the web client or a deployment build.
import { createClerkClient } from "@clerk/express";
import { once } from "node:events";
import { randomUUID } from "node:crypto";
import { createApp } from "../api/index";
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
  const server = createApp(undefined, undefined, null).listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  const users: string[] = [];
  const cleanup: Array<() => Promise<unknown>> = [];
  try {
    if (!address || typeof address === "string") throw Error();
    const base = "http://127.0.0.1:" + address.port + "/api/";
    async function actor() {
      const user = await clerk.users.createUser({
        emailAddress: ["rankedin-" + randomUUID() + "+clerk_test@example.com"],
        firstName: "Synthetic",
        lastName: "Reviewer",
        skipPasswordRequirement: true,
      });
      users.push(user.id);
      const session = await clerk.sessions.createSession({ userId: user.id });
      return async (path: string, status = 200, method = "GET", body?: object) => {
        const { jwt } = await clerk.sessions.getToken(session.id);
        const res = await fetch(base + path, {
          method,
          headers: { Authorization: "Bearer " + jwt, "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        if (res.status !== status) {
          console.error(method, path, "unexpected HTTP status", res.status);
          throw Error();
        }
        return res.json();
      };
    }
    const a = await actor();
    if ((await a("candidates")).length || (await a("jobs")).length) throw Error();
    const b = await actor();
    for (const [path, profile] of [
      [
        "candidates",
        {
          candidate_id: "TEST",
          name: "Synthetic",
          education: "Master",
          experience: 4,
          skills: ["SQL"],
          certifications: [],
        },
      ],
      [
        "jobs",
        {
          job_id: "TEST",
          title: "Demo",
          preferred_education: "Master",
          minimum_experience: 4,
          required_skills: ["SQL"],
        },
      ],
    ] as const) {
      await a(path, 201, "POST", profile);
      cleanup.push(() => a(path + "/TEST", 200, "DELETE"));
      if ((await b(path)).length) throw Error();
      await b(path + "/TEST", 404, "PUT", profile);
      await b(path + "/TEST", 404, "DELETE");
    }
    if ((await a("rank?job_id=TEST"))[0]?.match_details.score !== 100) throw Error();
    console.log("Live API persistence, ranking and cross-user checks passed.");
  } finally {
    let failed = false;
    for (const remove of cleanup)
      await remove().catch(() => {
        failed = true;
      });
    for (const id of users)
      await clerk.users.deleteUser(id).catch(() => {
        failed = true;
      });
    server.close();
    if (failed) {
      console.error(
        "Cleanup incomplete. Review this run's synthetic users and their TEST rows in both dashboards.",
      );
      process.exitCode = 1;
    }
  }
}
check().catch(() => {
  console.error("Live check stopped. Verify the opt-in flag, development configuration and migration.");
  process.exitCode = 1;
});
