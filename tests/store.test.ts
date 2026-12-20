import test from "node:test";
import assert from "node:assert/strict";
import { workspace } from "../backend/store.ts";
import { candidate, job } from "../backend/records.ts";

const profile = {
  candidate_id: "T",
  name: "Sample",
  education: "Unknown",
  experience: 3,
  skills: ["SQL"],
  certifications: [],
};
test("validate records and discard untrusted ownership", () => {
  assert.deepEqual(candidate(Object.assign({ owner_id: "attacker" }, profile)), profile);
  for (const changes of [{ skills: [null] }, { experience: -1 }, { name: "  " }, { candidate_id: "../" }])
    assert.throws(() => candidate({ ...profile, ...changes }), { status: 400 });
  assert.throws(() => job({ required_skills: [] }), { status: 400 });
});

test("Supabase SDK uses the scoped session, stable pages, confirmed mutations and safe errors", async (t) => {
  process.env.SUPABASE_URL = "https://storage.invalid";
  process.env.SUPABASE_PUBLISHABLE_KEY = "sb_publishable_fixture";
  const calls: Request[] = [];
  const responses = [
    Response.json([{ ...profile, position: 1 }], { headers: { "content-range": "0-0/2" } }),
    Response.json([{ ...profile, candidate_id: "B", position: 2 }], {
      headers: { "content-range": "0-0/1" },
    }),
    Response.json([profile]),
    Response.json([profile]),
    Response.json([]),
    Response.json({ code: "23505", message: "private" }, { status: 409 }),
    Response.json({ code: "X", message: "private" }, { status: 400 }),
    Response.json(false),
  ];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    calls.push(new Request(url, options));
    return responses.shift();
  });
  const db = workspace("user_A", "synthetic");
  assert.deepEqual(await db.candidates.list(), [profile, { ...profile, candidate_id: "B" }]);
  assert.deepEqual(await db.candidates.save(profile, false), profile);
  await db.candidates.save(profile, true);
  await assert.rejects(db.candidates.remove("T"), { status: 404 });
  await assert.rejects(db.candidates.save(profile, false), { status: 409 });
  await assert.rejects(db.candidates.list(), { status: 503, message: /storage is unavailable/ });
  await assert.rejects(db.reserveAI(), { status: 429 });
  for (const call of calls) {
    assert.equal(call.headers.get("authorization"), "Bearer synthetic");
    if (call.method !== "POST") assert.equal(new URL(call.url).searchParams.get("owner_id"), "eq.user_A");
  }
  assert.equal(new URL(calls[1].url).searchParams.get("position"), "gt.1");
  assert.deepEqual(await calls[2].json(), profile);
  assert.equal((await calls[3].json()).candidate_id, undefined);
});

import { evaluateCandidateMatch, projectMatch } from "../src/match";
import { candidates, jobs } from "../backend/demo";
test("projections change selected gaps only and every role has a range of matches", () => {
  const c = { ...profile, education: "Bachelor", experience: 2 };
  const j = {
    ...jobs[0],
    required_skills: ["SQL", "Docker", "Java", "React"],
    minimum_experience: 4,
    preferred_education: "Master",
  };
  const previous = evaluateCandidateMatch(c, j);
  assert.equal(projectMatch(c, j, ["Docker", "Other"]).score, previous.score + 17.5);
  assert.equal(projectMatch(c, j, previous.missing_skills).score, 85);
  assert.deepEqual(c.skills, ["SQL"]);
  assert.equal(evaluateCandidateMatch({ ...c, name: "Different" }, j).score, previous.score);
  assert.equal(new Set(candidates.map((c) => c.email)).size, 20);
  for (const j of jobs) {
    const scores = candidates.map((c) => evaluateCandidateMatch(c, j).score);
    assert.equal(Math.max(...scores), 100);
    assert.ok(Math.min(...scores) <= 30 && scores.some((s) => s > 30 && s < 90));
  }
});
import { catalog, resources, known } from "../backend/catalog";
import { defaults } from "../src/career";
test("catalog covers all roles, distinguishes searches, requires paid opt-in and restricts destinations", () => {
  assert.equal(new Set(catalog.map((r) => r.id)).size, catalog.length);
  for (const skill of jobs.flatMap((j) => j.required_skills)) assert.ok(known(skill), skill);
  for (const row of catalog) {
    const url = new URL(row.url);
    assert.equal(url.protocol, "https:");
    assert.ok(!url.username && !url.password && row.checked);
    assert.ok(!url.hostname.endsWith(".local"));
  }
  assert.ok(resources("K8S", 0, { ...defaults, paid: true }).some((r) => r.kind === "Professional exam"));
  assert.ok(!resources("aws", 0, defaults).some((r) => r.price === "Paid"));
  const search = resources("javascript:alert(1)&x", 0, defaults)[0];
  assert.equal(new URL(search.url).origin, "https://www.youtube.com");
  assert.equal(search.checked, undefined);
  assert.equal(known(" react.JS "), "React");
});
