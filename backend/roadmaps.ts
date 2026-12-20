import { examples } from "./examples.js";
import { createHash } from "node:crypto";
import type { GoogleGenAI } from "@google/genai";
import { ApiError, identifier } from "./records.js";
import { coach, validateOutline } from "./coach.js";
import { focus, guide, materialize, preferences } from "./plan.js";
import { known } from "./catalog.js";
import type { Stored, Library } from "./library";
import type { Workspace } from "./store";
import type { Roadmap, Snapshot, Preferences } from "../src/career";
import type { MatchDetails } from "../src/types";

type Pair = { candidate_id: string; job_id: string; title: string; match: MatchDetails };
export function samplePlan(pair: Pair, prefs = preferences()): Roadmap {
  const outline = guide(pair.match, prefs);
  const [project, ...steps] = examples[pair.job_id];
  outline.project = project;
  outline.timeline.forEach((week, i) => {
    week.milestone = steps[i] || "Deliver the project with a brief demonstration and a test report.";
  });
  return {
    ...materialize({ ...pair, prefs, outline, source: "Illustrative demo" }),
    completed: [],
  };
}
export function restore(row?: Stored): Roadmap {
  if (!row) throw new ApiError(404, "Roadmap not found.");
  const { id, created_at, updated_at, completed, saved, snapshot: s } = row;
  const prefs = preferences(s.prefs);
  // Reconstruct links from our catalog even if a user wrote their own JSON through PostgREST.
  const outline = s.source === "Gemini" ? validateOutline(s.outline, s.match, prefs) : s.outline;
  const plan = materialize({
    candidate_id: identifier(s.candidate_id),
    job_id: identifier(s.job_id),
    title: s.title,
    match: s.match,
    prefs,
    outline,
    source: s.source,
  });
  return { ...plan, id, created_at, updated_at, saved, completed };
}
export async function generate(
  db: Workspace,
  ai: GoogleGenAI | null,
  pair: Pair,
  prefs: Preferences,
  regenerate: boolean,
): Promise<Roadmap> {
  const since = new Date(Date.now() - 86400000).toISOString();
  const key = createHash("sha256")
    .update(JSON.stringify([1, pair, prefs]))
    .digest("hex");
  const store = db.plans;
  const fallback: Snapshot = { ...pair, prefs, source: "Study guide", outline: guide(pair.match, prefs) };
  let snapshot = fallback,
    notice = "";
  try {
    if (!store) throw new ApiError(503, "Roadmap storage unavailable.");
    if (!regenerate) {
      const cached = await store.recent(key, since);
      if (cached?.snapshot.source === "Gemini")
        return { ...restore(cached), notice: "Reused this private plan from the last 24 hours." };
    }
    if (!ai) throw new ApiError(503, "Gemini is not configured.");
    if (focus(pair.match, prefs).some((t) => !known(t.skill)))
      throw new ApiError(400, "Unrecognized skill labels stay local.");
    await db.reserveAI(true);
    snapshot = { ...pair, prefs, source: "Gemini", outline: await coach(ai, pair.match, prefs) };
  } catch (e) {
    notice = e instanceof ApiError ? e.message : "AI planning is temporarily unavailable.";
  }
  try {
    if (!store) throw new Error();
    if (snapshot === fallback) {
      // Do not create another draft on every quota error or offline retry.
      const previous = await store.recent(key, since);
      if (previous) return { ...restore(previous), notice: notice + " Showing the previous plan." };
    }
    return { ...restore(await store.draft(key, snapshot, since)), notice };
  } catch {
    return {
      ...materialize(snapshot),
      completed: [],
      notice: notice + " Saving unavailable. Retry when workspace storage reconnects.",
    };
  }
}
export function planId(value: unknown) {
  if (typeof value !== "string" || !/^([a-f0-9]{8}-)([a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(value))
    throw new ApiError(400, "Invalid roadmap ID.");
  return value;
}
export async function progress(
  store: Library,
  id: string,
  body: { completed?: unknown; updated_at?: string },
) {
  const plan = restore(await store.get(id));
  const allowed = new Set([
    ...plan.resources.map((r) => r.id),
    ...plan.outline.timeline.map((_, i) => "week-" + (i + 1)),
  ]);
  if (
    !Array.isArray(body?.completed) ||
    body.completed.length > allowed.size ||
    !body.completed.every((k) => allowed.has(k))
  )
    throw new ApiError(400, "Invalid progress selection.");
  const updated =
    body.updated_at === plan.updated_at &&
    (await store.save(id, plan.updated_at, [...new Set<string>(body.completed)]));
  if (!updated) throw new ApiError(409, "This plan changed. Reopen it before saving progress.");
  return restore(updated);
}
