import { library, type Library } from "./library.js";
import { candidates } from "./profiles.js";
import { jobs } from "./openings.js";
import type { Setup, SetupAction } from "../src/types";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Candidate, Job } from "../src/types";
import { ApiError } from "./records.js";

export interface Collection<T> {
  list(id?: string): Promise<T[]>;
  save(record: T, update: boolean): Promise<T>;
  remove(id: string): Promise<void>;
}
export interface Workspace {
  plans?: Library;
  candidates: Collection<Candidate>;
  jobs: Collection<Job>;
  setup(action: SetupAction, revision?: number): Promise<Setup>;
  reserveAI(roadmap?: boolean): Promise<void>;
}

function check({ error, status }: { error: { code: string } | null; status: number }) {
  if (!error) return;
  if (error.code === "23505") throw new ApiError(409, "This ID already exists. Choose another ID.");
  if (error.code === "23514") throw new ApiError(400, "Check field lengths and values.");
  if (status === 401) throw new ApiError(401, "Session rejected. Sign in again or check Clerk integration.");
  if (status === 403) throw new ApiError(403, "Access denied. Check workspace permissions.");
  throw new ApiError(503, "Workspace storage is unavailable. Retry in a moment.");
}

function collection<T extends Candidate | Job>(
  db: SupabaseClient,
  owner: string,
  table: string,
  key: string,
  fields: string,
): Collection<T> {
  const rows = () => db.from(table);
  const original = fields.replace(/,(project,email,)?starter$/, "");
  // During the additive rollout only, let old installations continue to read existing records.
  const legacy = () => collection<T>(db, owner, table, key, original);
  const missing = () => new ApiError(404, "Record not found. Refresh your workspace.");
  return {
    async list(id) {
      const result: T[] = [];
      // Stable insertion order preserves the original merge sort's left-first ties.
      // Keyset paging also works when PostgREST caps responses below our page size.
      let after = 0;
      for (;;) {
        let query = rows()
          .select(fields + ",position", { count: "exact" })
          .eq("owner_id", owner)
          .gt("position", after)
          .order("position")
          .limit(500);
        if (id !== undefined) query = query.eq(key, id);
        const page = await query;
        if (fields !== original && page.error?.code === "42703") return legacy().list(id);
        check(page);
        const data = page.data as unknown as (T & { position: number })[];
        for (const { position, ...record } of data) {
          after = position;
          result.push(record as unknown as T);
        }
        if (!data.length || (page.count !== null && page.count <= data.length)) return result;
      }
    },
    async save(record, update) {
      const values: Record<string, unknown> = { ...record };
      const id = values[key];
      // RLS supplies owner_id from the same signed token. IDs cannot change on PUT.
      if (update) delete values[key];
      const mutation = update
        ? rows().update(values).eq("owner_id", owner).eq(key, id)
        : rows().insert(values);
      const response = await mutation.select(fields).maybeSingle();
      if (fields !== original && ["42703", "PGRST204"].includes(response.error?.code)) {
        if (values.email || values.project)
          throw new ApiError(503, "Apply the starter migrations to save contact or project details.");
        delete values.email;
        delete values.project;
        return legacy().save({ ...values, [key]: id } as unknown as T, update);
      }
      check(response);
      if (!response.data) throw missing();
      return response.data as unknown as T;
    },
    async remove(id) {
      const response = await rows().delete().eq("owner_id", owner).eq(key, id).select(key).maybeSingle();
      check(response);
      if (!response.data) throw missing();
    },
  };
}

export function workspace(owner: string, token: string): Workspace {
  const { SUPABASE_URL: url, SUPABASE_PUBLISHABLE_KEY: key } = process.env;
  if (!url || !key?.startsWith("sb_publishable_"))
    throw new ApiError(503, "Supabase configuration is incomplete.");
  const db = createClient(url, key, { accessToken: async () => token });
  return {
    plans: library(db, owner, check),
    candidates: collection<Candidate>(
      db,
      owner,
      "candidates",
      "candidate_id",
      "candidate_id,name,education,experience,skills,certifications,project,email,starter",
    ),
    jobs: collection<Job>(
      db,
      owner,
      "jobs",
      "job_id",
      "job_id,title,required_skills,minimum_experience,preferred_education,starter",
    ),
    async setup(operation, expected_revision = 0) {
      const result = await db.rpc("starter_workspace", {
        operation,
        expected_revision,
        ...(operation === "load" ? { profiles: candidates, openings: jobs } : {}),
      });
      if (result.error?.code === "PGRST202")
        throw new ApiError(503, "Starter workspace setup awaits the database migrations.");
      check(result);
      return result.data;
    },
    async reserveAI(roadmap = false) {
      const response = await db.rpc("reserve_generation", { roadmap });
      check(response);
      checkBudget(response.data);
    },
  };
}

export function checkBudget(status: string) {
  if (status === "ok") return;
  if (status === "busy")
    throw new ApiError(429, "A roadmap was requested recently. Wait 45 seconds before regenerating.");
  if (status === "minute" || status === "day")
    throw new ApiError(429, "Shared Gemini limit reached. Try again next " + status + ".");
  throw new ApiError(429, "Hourly Gemini limit reached. Try again next hour.");
}
