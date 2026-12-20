import { createClerkClient } from "@clerk/express";
import { createClient } from "@supabase/supabase-js";
import { chromium, type Browser, type Page } from "playwright-core";
import { once } from "node:events";
import { resolve } from "node:path";
import express from "express";
import { createApp } from "../api/index";
import { authenticate, origins } from "../backend/auth";
import { workspace } from "../backend/store";
import { localDatabase } from "../tests/local";

type Clerk = ReturnType<typeof createClerkClient>;
const baseline = process.argv.includes("--baseline");
const origin = "http://127.0.0.1:3000";
const check = (ok: unknown, step: string) => {
  if (!ok) {
    console.error("Failed check:", step);
    throw Error();
  }
};

function start(app: ReturnType<typeof createApp>) {
  check(origins().includes(origin), "APP_ORIGINS must include local test origin");
  app.use(express.static("dist"));
  app.get("*", (_req, res) => res.sendFile(resolve("dist/index.html")));
  return app.listen(3000, "127.0.0.1");
}

async function signIn(browser: Browser, clerk: Clerk, id: string) {
  const page = await browser.newPage();
  page.setDefaultTimeout(20000);
  page.on("response", (r) => {
    if (r.url().startsWith(origin + "/api/") && r.status() >= 400)
      console.log("Browser API status", r.status());
  });
  await page.goto(origin + "/#/candidates", { waitUntil: "commit" });
  await page.waitForURL("**/sign-in**", { waitUntil: "commit" });
  await page.locator("input[name=identifier]").waitFor();
  check(new URL(page.url()).origin === origin, "local sign-in origin");
  const ticket = await clerk.signInTokens.createSignInToken({ userId: id, expiresInSeconds: 60 });
  const result = await page
    .evaluate(async (ticket) => {
      const client = (window as any).Clerk;
      try {
        const signIn = await client.client.signIn.create({ strategy: "ticket", ticket });
        if (signIn.status !== "complete") return false;
        await client.setActive({ session: signIn.createdSessionId });
        return true;
      } catch {
        return false;
      }
    }, ticket.token)
    .catch(() => false);
  if (!result) console.log("Waiting for Clerk redirect");
  await page.waitForURL("**/#/candidates", { waitUntil: "commit" });
  await page.locator(".workspace").waitFor();
  const token = async () => {
    const jwt: string = await page.evaluate(() => (window as any).Clerk.session.getToken());
    check((await authenticate(jwt)) === id, "signed browser identity");
    return jwt;
  };
  await token();
  const db = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
    accessToken: token,
  });
  console.log("Clerk browser authentication passed");
  return { page, token, db };
}

async function signOut(page: Page) {
  await page.locator(".cl-userButtonTrigger").click();
  await page
    .getByRole("menuitem", { name: /sign out/i })
    .or(page.getByRole("button", { name: /sign out/i }))
    .first()
    .click();
  await page.locator(".landing").waitFor();
  await page.goto(origin + "/#/home", { waitUntil: "commit" });
  await page.waitForURL("**/sign-in**", { waitUntil: "commit" });
  await page.locator("input[name=identifier]").waitFor();
  console.log("Sign-out and private route redirect passed");
}

type Actor = Awaited<ReturnType<typeof signIn>>;

async function api(actor: Actor, path: string, status = 200, method = "GET", body?: object) {
  const res = await fetch(origin + "/api/" + path, {
    method,
    headers: {
      Authorization: "Bearer " + (await actor.token()),
      "Content-Type": "application/json",
      Origin: origin,
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(45000),
  });
  check(res.status === status, method + " " + path + " returned " + res.status + " expected " + status);
  return res.json();
}

const profile = {
  candidate_id: "LIVE1",
  name: "Sample One",
  education: "Bachelor",
  experience: 2,
  skills: ["SQL"],
  certifications: [],
};
const job = {
  job_id: "LIVEJ",
  title: "Sample role",
  preferred_education: "Master",
  minimum_experience: 4,
  required_skills: ["SQL", "React"],
};

async function exercise(a: Actor, b: Actor, gemini: boolean) {
  const { page } = a;
  for (const actor of [a, b])
    for (const table of ["jobs", "candidates"]) {
      check((await api(actor, table)).length === 0, "empty new workspace");
    }
  console.log("Fresh Supabase workspaces passed");
  if (!baseline) {
    check((await api(a, "setup")).firstRun, "new setup");
    await api(a, "setup", 200, "POST", { action: "empty", revision: 0 });
    const status = await api(b, "setup", 200, "POST", { action: "load", revision: 0 });
    check(status.candidates === 20 && status.jobs === 10, "hosted samples");
    await api(b, "setup", 200, "POST", { action: "remove", revision: 1, confirm: true });
    await page.reload();
    console.log("Hosted setup, load and removal passed");
  }
  let aiPassed = true;
  if (gemini) {
    await page.locator('a[href="#/upload"]').first().click();
    await page
      .locator("textarea")
      .fill("Sample One\nBachelor of Science in Computing\n2 years of experience\nSkills: SQL");
    await page.getByRole("button", { name: "Extract profile" }).click();
    await page.locator("input[name=id]").waitFor({ timeout: 45000 });
    aiPassed =
      (await page.getByText("Gemini AI Parser", { exact: true }).isVisible()) &&
      (await page.locator("input[name=skills]").inputValue()).includes("SQL") &&
      Number(await page.locator("input[name=years]").inputValue()) === 2;
    console.log("Gemini extraction and field checks", aiPassed);
    await page.locator("input[name=id]").fill(profile.candidate_id);
    await page.locator("input[name=name]").fill("Sample reviewed");
    await page.getByRole("button", { name: "Save candidate" }).click();
    await page.getByText("Candidate saved").waitFor();
    await page.getByRole("link", { name: "View candidates" }).click();
    await page.getByRole("button", { name: /Sample reviewed/ }).waitFor();
    await page.reload({ waitUntil: "commit" });
    await page.getByRole("button", { name: /Sample reviewed/ }).waitFor();
    check((await api(a, "candidates"))[0].name === "Sample reviewed", "review persisted on refresh");
    console.log("Reviewed profile saved and reloaded in Chrome");
  } else await api(a, "candidates", 201, "POST", profile);
  await api(a, "candidates", 409, "POST", profile);
  await api(a, "candidates/LIVE1", 200, "PUT", profile);
  await api(a, "jobs", 201, "POST", { ...job, title: "Before edit" });
  await api(a, "jobs/LIVEJ", 200, "PUT", job);
  check((await api(a, "jobs"))[0].title === job.title, "updated job");
  console.log("Create, update and duplicate checks passed");
  for (const [table, key, id, field, row] of [
    ["candidates", "candidate_id", "LIVE1", "name", profile],
    ["jobs", "job_id", "LIVEJ", "title", job],
  ] as const) {
    check((await api(b, table)).length === 0, "application isolation");
    await api(b, table + "/" + id, 404, "PUT", row);
    await api(b, table + "/" + id, 404, "DELETE");
    // Use only the two consenting test identities and their own synthetic IDs.
    const read = await b.db.from(table).select(key).eq(key, id);
    const update = await b.db
      .from(table)
      .update({ [field]: "Other" })
      .eq(key, id)
      .select(key);
    const remove = await b.db.from(table).delete().eq(key, id).select(key);
    for (const response of [read, update, remove])
      check(!response.error && response.data?.length === 0, "RLS " + table);
    const original = await a.db.from(table).select("*").eq(key, id).single();
    check(!original.error && original.data[field] === row[field], "owner retained " + table);
    await api(b, table, 201, "POST", { ...row, [field]: "Second workspace" });
    const other = await b.db.from(table).select("*").eq(key, id).single();
    check(
      !other.error &&
        other.data[field] === "Second workspace" &&
        original.data.owner_id !== other.data.owner_id,
      "overlapping IDs",
    );
    await api(b, table + "/" + id, 200, "DELETE");
    console.log(table, "API and direct RLS read/update/delete isolation and overlapping IDs passed");
  }
  await api(b, "rank?job_id=LIVEJ", 404);
  await api(b, "skill-gap?candidate_id=LIVE1&job_id=LIVEJ", 404);
  check((await api(b, "analytics")).total_candidates === 0, "second workspace empty");
  await api(a, "candidates", 201, "POST", {
    ...profile,
    candidate_id: "LIVE2",
    name: "Sample Two",
    experience: 4,
    education: "Master",
    skills: ["React", "SQL"],
  });
  const ranked = await api(a, "rank?job_id=LIVEJ");
  const d = ranked[1].match_details;
  check(
    ranked.length === 2 &&
      ranked[0].candidate_id === "LIVE2" &&
      ranked[0].match_details.score === 100 &&
      ranked[1].candidate_id === "LIVE1" &&
      d.score === 50 &&
      d.breakdown.skills_contrib === 35 &&
      d.breakdown.experience_contrib === 10 &&
      d.breakdown.education_contrib === 5,
    "ranking breakdown",
  );
  check((await api(a, "search?skill=react"))[0].candidate_id === "LIVE2", "skill index");
  check((await api(a, "analytics")).total_candidates === 2, "analytics");
  const path = "skill-gap?candidate_id=LIVE1&job_id=LIVEJ";
  check((await api(a, path)).missing_skills.join() === "React", "skill gap");
  check((await api(a, "recommender?candidate_id=LIVE1"))[0].score === 50, "role recommendations");
  console.log("Scores 100/50, breakdown 35/10/5, search, analytics, gaps and recommendations passed");
  if (gemini) {
    const plan = await api(a, path, 200, "POST", { roadmap: true, preferences: { weeks: 2, hours: 4 } });
    check(
      plan.source === "Gemini" &&
        plan.outline.timeline.length === 2 &&
        plan.resources.some((r) => r.skill === "React"),
      "Gemini roadmap",
    );
    console.log("Live Gemini roadmap and catalog passed. Storage:", baseline ? "local" : "hosted");
    const url = "roadmaps/" + plan.id;
    await api(a, url, 200, "PATCH", { updated_at: plan.updated_at, completed: ["week-1"] });
    check((await api(a, url)).completed.includes("week-1"), "reopen saved progress");
    await api(b, url, 404);
    await api(a, url, 200, "DELETE");
    console.log("Plan save, progress, isolation and deletion passed");
  }
  check(aiPassed, "Gemini extraction");
}

// Keep quota data local because the live counter is intentionally inaccessible for deletion.
// All profile, job and analysis requests use the real Supabase client and the signed browser JWT.
export async function runTests(clerk: Clerk, ids: string[], gemini: boolean) {
  check(ids.length === 2, "two users");
  const local = await localDatabase();
  const app = createApp(
    undefined,
    (sub, token) => ({
      ...workspace(sub, token),
      reserveAI: local.connect(sub).reserveAI,
      ...(baseline ? { plans: local.connect(sub).plans } : {}),
    }),
    gemini ? undefined : null,
  );
  const server = start(app);
  let browser: Browser | undefined;
  try {
    await once(server, "listening");
    browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || "chrome" });
    const a = await signIn(browser, clerk, ids[0]);
    const b = await signIn(browser, clerk, ids[1]);
    await exercise(a, b, gemini);
    await new Promise<void>((resolve) => server.close(() => resolve()));
    const fresh = start(createApp());
    try {
      await once(fresh, "listening");
      check((await api(a, "rank?job_id=LIVEJ")).length === 2, "persistence across API restart");
      // The test created the job through the API, outside the browser's current snapshot.
      await a.page.reload({ waitUntil: "commit" });
      await a.page.getByRole("heading", { name: "Candidates", exact: true }).waitFor();
      await a.page.locator('a[href="#/ranking"]').first().click();
      await a.page.getByRole("heading", { name: /rank/i }).first().waitFor();
      await a.page.locator(".board-item").first().waitFor();
      await a.page.getByLabel("Compare Sample One").check();
      await a.page.getByLabel("Compare Sample Two").check();
      const scores = await a.page.locator(".compare .score").allTextContents();
      check(scores.length === 2 && scores.includes("100") && scores.includes("50"), "comparison");
      console.log("Express restart persistence and browser comparison passed");
      await api(a, "jobs/LIVEJ", 200, "DELETE");
      for (const id of ["LIVE1", "LIVE2"]) await api(a, "candidates/" + id, 200, "DELETE");
      for (const table of ["candidates", "jobs"])
        check((await api(a, table)).length === 0, "deletion confirmed");
      console.log("Live deletions confirmed");
      await signOut(a.page);
    } finally {
      fresh.close();
    }
  } finally {
    await browser?.close();
    if (server.listening) server.close();
    await local.db.close();
  }
}

export async function cleanup(clerk: Clerk, ids: string[]) {
  let failed = false;
  for (const id of ids) {
    try {
      const user = await clerk.users.getUser(id);
      check(
        /^rankedin-[a-f0-9-]+\+clerk_test@example\.com$/.test(user.primaryEmailAddress?.emailAddress || "") &&
          !!user.privateMetadata.rankedInRun,
        "test account provenance",
      );
      const session = await clerk.sessions.createSession({ userId: id });
      try {
        const db = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
          accessToken: async () => (await clerk.sessions.getToken(session.id)).jwt,
        });
        if (!baseline) {
          for (const table of ["learning_roadmaps", "workspace_setup", "candidates", "jobs"]) {
            const r = await db.from(table).delete().eq("owner_id", id);
            check(!r.error, "delete verified test owner data");
            const rows = await db.from(table).select("owner_id").eq("owner_id", id);
            check(!rows.error && !rows.data.length, "verify cleanup");
          }
        }
        for (const [table, key, values] of [
          ["candidates", "candidate_id", ["LIVE1", "LIVE2"]],
          ["jobs", "job_id", ["LIVEJ"]],
        ] as const) {
          const removed = await db.from(table).delete().eq("owner_id", id).in(key, values);
          check(!removed.error, "remove synthetic records");
          const remaining = await db.from(table).select(key).eq("owner_id", id);
          check(!remaining.error && remaining.data.length === 0, "verify no remaining rows");
        }
      } finally {
        await clerk.sessions.revokeSession(session.id);
      }
      console.log("Confirmed zero test rows for one owner");
      await clerk.users.deleteUser(id);
      check((await clerk.users.getUserList({ userId: [id] })).totalCount === 0, "account cleanup");
      console.log("Confirmed test account deletion");
    } catch (e) {
      failed = true;
      console.error("Cleanup requires review", e.status, e.errors?.[0]?.code);
    }
  }
  check(!failed, "cleanup");
}
