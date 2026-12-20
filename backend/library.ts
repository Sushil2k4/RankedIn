import type { SupabaseClient } from "@supabase/supabase-js";
import type { Snapshot, LibraryItem } from "../src/career";
import { ApiError } from "./records.js";
export type Stored = {
  id: string;
  snapshot: Snapshot;
  created_at: string;
  updated_at: string;
  saved: boolean;
  completed: string[];
};
export interface Library {
  recent(key: string, since: string): Promise<Stored | undefined>;
  draft(key: string, snapshot: Snapshot, since: string): Promise<Stored>;
  list(offset: number): Promise<LibraryItem[]>;
  get(id: string): Promise<Stored | undefined>;
  save(id: string, updated: string, completed: string[]): Promise<Stored | undefined>;
  remove(id: string): Promise<boolean>;
}
export const pageSize = 12;
export function library(
  db: SupabaseClient,
  owner: string,
  check: (r: { error: { code: string } | null; status: number }) => void,
): Library {
  const table = () => db.from("learning_roadmaps");
  const fields = "id,snapshot,created_at,updated_at,saved,completed";
  const byOwner = () => table().select(fields).eq("owner_id", owner);
  return {
    async recent(key, since) {
      const r = await byOwner()
        .eq("fingerprint", key)
        .gte("created_at", since)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      check(r);
      return r.data || undefined;
    },
    async draft(fingerprint, snapshot, since) {
      const cleanup = await table().delete().eq("owner_id", owner).eq("saved", false).lt("created_at", since);
      check(cleanup);
      const r = await table().insert({ fingerprint, snapshot }).select(fields).single();
      check(r);
      if (!r.data) throw new ApiError(503, "Plan storage unavailable.");
      return r.data;
    },
    async list(offset) {
      const r = await table()
        .select("id,created_at,candidate_id:snapshot->>candidate_id,title:snapshot->>title")
        .eq("owner_id", owner)
        .eq("saved", true)
        .order("created_at", { ascending: false })
        .order("id")
        .range(offset, offset + pageSize - 1);
      check(r);
      return r.data as LibraryItem[];
    },
    async get(id) {
      const r = await byOwner().eq("id", id).maybeSingle();
      check(r);
      return r.data || undefined;
    },
    async save(id, updated, completed) {
      const r = await table()
        .update({ saved: true, completed })
        .eq("owner_id", owner)
        .eq("id", id)
        .eq("updated_at", updated)
        .select(fields)
        .maybeSingle();
      check(r);
      return r.data || undefined;
    },
    async remove(id) {
      const r = await table().delete().eq("owner_id", owner).eq("id", id).select("id").maybeSingle();
      check(r);
      return !!r.data;
    },
  };
}
