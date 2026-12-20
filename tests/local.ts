import { checkBudget } from "../backend/store";
import { candidates, jobs } from "../backend/demo";
import type { Setup } from "../src/types";
import { PGlite } from "@electric-sql/pglite";
import { readdirSync, readFileSync } from "node:fs";
import type { Collection, Workspace } from "../backend/store";
import { ApiError } from "../backend/records";
import type { Candidate, Job } from "../src/types";
import { createApp } from "../api/index";

// Test-only adapter. Each transaction sets its own JWT context in local PostgreSQL.
export async function localDatabase() {
  const db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create schema auth;
    grant usage on schema auth to authenticated;
    create function auth.jwt() returns jsonb language sql stable as
    $$ select current_setting('request.jwt.claims',true)::jsonb $$;`);
  for (const file of readdirSync("supabase/migrations")
    .filter((f) => f.endsWith(".sql"))
    .sort())
    await db.exec(readFileSync("supabase/migrations/" + file, "utf8"));
  function connect(sub: string): Workspace {
    async function query<T>(sql: string, args: unknown[]) {
      try {
        return await db.transaction(async (tx) => {
          await tx.exec("set local role authenticated");
          await tx.query("select set_config('request.jwt.claims',$1,true)", [
            JSON.stringify({ sub, iss: "https://picked-whale-1785.clerk.accounts.dev" }),
          ]);
          return (await tx.query<T>(sql, args)).rows;
        });
      } catch (e) {
        if (e.code === "23505") throw new ApiError(409, "Duplicate ID");
        throw e;
      }
    }
    function table<T extends Candidate | Job>(name: string, fields: string): Collection<T> {
      const [key, ...cols] = fields.split(",");
      const params = cols.map((_, i) => "$" + (i + 2));
      return {
        list: (id) =>
          query<T>(
            "select " +
              fields +
              " from " +
              name +
              " where ($1::text is null or " +
              key +
              "=$1) order by position",
            [id ?? null],
          ),
        async save(row, update) {
          const statement = update
            ? "update " +
              name +
              " set " +
              cols.map((c, i) => c + "=" + params[i]).join(",") +
              " where " +
              key +
              "=$1"
            : "insert into " + name + "(" + fields + ") values ($1," + params.join(",") + ")";
          const [result] = await query<T>(
            statement + " returning " + fields,
            fields.split(",").map((c) => row[c] ?? null),
          );
          if (!result) throw new ApiError(404, "Not found");
          return result;
        },
        async remove(id) {
          if (!(await query("delete from " + name + " where " + key + "=$1 returning " + key, [id])).length)
            throw new ApiError(404, "Not found");
        },
      };
    }
    return {
      candidates: table(
        "candidates",
        "candidate_id,name,education,skills,experience,certifications,project,email",
      ),
      jobs: table("jobs", "job_id,title,required_skills,minimum_experience,preferred_education"),
      async setup(operation, revision = 0) {
        return (
          await query<{ status: Setup }>("select starter_workspace($1,$2,$3,$4) status", [
            operation,
            revision,
            JSON.stringify(candidates),
            JSON.stringify(jobs),
          ])
        )[0].status;
      },
      reserveAI: async (roadmap = false) => {
        checkBudget(
          (await query<{ status: string }>("select reserve_generation($1) status", [roadmap]))[0].status,
        );
      },
    };
  }
  const mockAuth = async (token: string) => {
    if (!["test.A.session", "test.B.session"].includes(token)) throw new ApiError(401, "Invalid session");
    return token.split(".")[1];
  };
  return {
    db,
    connect,
    app: (ai: Parameters<typeof createApp>[2] = null) => createApp(mockAuth, connect, ai),
  };
}
