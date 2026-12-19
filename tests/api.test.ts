import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { once } from "node:events";

test("synthetic hiring workflow with isolated storage and offline parsing", async (t) => {
  const cwd = process.cwd();
  const dir = mkdtempSync(join(tmpdir(), "rankedin-"));
  process.chdir(dir);
  delete process.env.GEMINI_API_KEY;
  process.env.RANKEDIN_DATA_DIR = join(dir, "test-only");
  t.after(() => {
    process.chdir(cwd);
    rmSync(dir, { recursive: true, force: true });
  });
  const { default: app } = await import("../api/index.ts");
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());
  const address = server.address();
  assert.ok(address && typeof address !== "string");
  const port = address.port;
  async function api(path: string, body?: unknown, status = 200) {
    const response = await fetch(
      "http://127.0.0.1:" + port + "/api/" + path,
      body
        ? {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          }
        : {},
    );
    assert.equal(response.status, status, path);
    return response.json();
  }
  assert.deepEqual(await api("candidates"), []);
  await api("parse-resume", { text: " " }, 400);
  const parsed = await api("parse-resume", {
    text: "Sample Profile\nBachelor of Science\nPython, SQL\n2 years",
  });
  assert.match(parsed.method, /Heuristic/);
  const dates = await api("parse-resume", {
    text: "Sample Profile\n2018–2022",
  });
  assert.equal(dates.candidate.education, "Unknown");
  assert.equal(dates.candidate.experience, 4);
  const profile = { ...parsed.candidate, candidate_id: "A" };
  await api("candidates", profile);
  await api("candidates", profile, 400);
  await api("candidates", {
    ...profile,
    candidate_id: "B",
    name: "Second Profile",
  });
  await api("candidates", {
    ...profile,
    candidate_id: "C",
    name: "Third Profile",
    experience: 5,
    skills: ["Python", "React"],
    education: "Master",
  });
  const job = {
    job_id: "J",
    title: 'Team\'s "Test", role',
    required_skills: ["Python", "React"],
    minimum_experience: 4,
    preferred_education: "Master",
  };
  await api("jobs", job);
  await api("jobs", job, 400);
  assert.deepEqual(await api("jobs"), [job]);
  await api("rank?job_id=invalid", undefined, 404);
  const result = await api("rank?job_id=J");
  assert.deepEqual(
    result.map((r) => [r.candidate_id, r.rank, r.match_details.score]),
    [
      ["C", 1, 100],
      ["A", 2, 50],
      ["B", 3, 50],
    ],
  );
  const pair = "candidate_id=A&job_id=J";
  const match = await api("match?" + pair);
  assert.deepEqual(match, result[1].match_details);
  assert.deepEqual(match.breakdown, {
    skills_contrib: 35,
    experience_contrib: 10,
    education_contrib: 5,
  });
  assert.equal(
    (await api("search?skill=PYTHON&min_exp=4&education_token=master")).length,
    1,
  );
  assert.equal((await api("analytics")).total_candidates, 3);
  assert.equal((await api("recommender?candidate_id=A"))[0].score, 50);
  const gap = await api("skill-gap?" + pair);
  assert.deepEqual(gap.missing_skills, ["React"]);
  await api("skill-gap?"+pair,{generate:true},503);
  assert.deepEqual(await api("skill-gap?candidate_id=C&job_id=J",{generate:true}),{courses:[]});
  assert.match(gap.learning_recommendations[0], /React/);
  assert.equal(
    (await api("resume-score?candidate_id=A")).breakdown.experience,
    10,
  );
});
