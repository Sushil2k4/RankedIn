import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";

test("PostgreSQL migration enforces owner isolation, constraints, stable order and quota", async (t) => {
  const db = new PGlite();
  t.after(() => db.close());
  await db.exec(`create role anon; create role authenticated; create schema auth;
    grant usage on schema auth to authenticated;
    create function auth.jwt() returns jsonb language sql stable as
    $$ select current_setting('request.jwt.claims',true)::jsonb $$;`);
  await db.exec(readFileSync("supabase/migrations/202612200001_workspace.sql", "utf8"));
  const login = (sub: string, iss = "https://picked-whale-1785.clerk.accounts.dev") =>
    db.query("select set_config('request.jwt.claims',$1,false)", [JSON.stringify({ sub, iss })]);
  await db.exec("set role anon");
  await assert.rejects(db.query("select * from candidates"), /permission denied/);
  await db.exec("set role authenticated");
  for (const [table, id, field, insert] of [
    [
      "candidates",
      "candidate_id",
      "name",
      "insert into candidates(candidate_id,name,education,skills,experience,certifications) values ('X','Sample','Master','{Python}',3,'{}')",
    ],
    [
      "jobs",
      "job_id",
      "title",
      "insert into jobs(job_id,title,required_skills,minimum_experience,preferred_education) values ('X','Engineer','{Python}',3,'Any')",
    ],
  ]) {
    await login("user_A");
    await db.query(insert);
    await assert.rejects(db.query(insert), /duplicate key/);
    await assert.rejects(db.query(`update ${table} set owner_id='user_B'`), /permission denied/);
    await assert.rejects(db.query(`update ${table} set ${field}=''`), /check constraint/);
    await db.query(`update ${table} set ${field}='Edited'`);
    await login("user_A", "other");
    await assert.rejects(db.query(insert), /row-level security/);
    await login("user_B");
    for (const op of ["select * from", "delete from", "update"]) {
      const change = op === "update" ? " set " + field + "='Other'" : "";
      const ret = op === "select * from" ? "" : " returning *";
      assert.deepEqual((await db.query(`${op} ${table}${change} where ${id}='X'${ret}`)).rows, []);
    }
    await db.query(insert);
    await db.query("delete from " + table);
    await login("user_A");
    assert.deepEqual((await db.query(`select ${field},position from ${table}`)).rows, [
      { [field]: "Edited", position: 1 },
    ]);
  }
  await assert.rejects(db.query("update candidates set skills='{NULL}'"), /check constraint/);
  const reserve = async () => (await db.query("select reserve_ai_call() ok")).rows[0];
  for (let i = 0; i < 21; i++) assert.deepEqual(await reserve(), { ok: i < 20 });
  await login("user_B");
  assert.deepEqual(await reserve(), { ok: true });
});

import { localDatabase } from "./local";
test("persistent budgets, generation lease and owner-scoped library", async (t) => {
  const local = await localDatabase();
  t.after(() => local.db.close());
  const a = local.connect("A"),
    b = local.connect("B");
  await a.reserveAI(true);
  await assert.rejects(local.connect("A").reserveAI(true), /45 seconds/);
  for (let n = 0; n < 9; n++) await b.reserveAI();
  await assert.rejects(a.reserveAI(), /minute/);
  const plan = await a.plans.draft("0".repeat(64), { title: "Private" } as any, new Date(0).toISOString());
  const saved = await a.plans.save(plan.id, plan.updated_at, ["week-1"]);
  assert.ok(saved);
  assert.equal((await local.connect("A").plans.list(0)).length, 1);
  assert.deepEqual(await b.plans.list(0), []);
  assert.equal(await b.plans.get(plan.id), undefined);
  assert.equal(await b.plans.save(plan.id, saved.updated_at, []), undefined);
  assert.equal(await b.plans.remove(plan.id), false);
  assert.deepEqual((await a.plans.get(plan.id)).completed, ["week-1"]);
  assert.equal(await a.plans.remove(plan.id), true);
});
