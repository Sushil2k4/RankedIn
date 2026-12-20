import type { Candidate, Job } from "../src/types";
import type { Workspace, Collection } from "./store";
import { ApiError } from "./records.js";

import { candidates } from "./profiles.js";
import { jobs } from "./openings.js";
export { candidates, jobs };
async function denied(): Promise<never> {
  throw new ApiError(405, "Read-only demo.");
}
function sample<T>(data: T[], key: keyof T): Collection<T> {
  return { list: async (id) => data.filter((item) => !id || item[key] === id), save: denied, remove: denied };
}
export const demo: Workspace = {
  candidates: sample<Candidate>(candidates, "candidate_id"),
  jobs: sample<Job>(jobs, "job_id"),
  setup: denied,
  reserveAI: denied,
};
