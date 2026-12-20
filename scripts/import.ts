import dotenv from "dotenv";
import { readFileSync } from "node:fs";
import { parse } from "csv-parse/sync";
import { authenticate } from "../backend/auth";
import { candidate, job, ApiError } from "../backend/records";
import { workspace } from "../backend/store";
import * as demo from "../backend/demo";

dotenv.config({ quiet: true });
const columns = {
  candidates: "candidate_id,name,education,skills,experience,certifications",
  jobs: "job_id,title,required_skills,minimum_experience,preferred_education",
};
function read(table: keyof typeof columns) {
  const rows: string[][] = parse(readFileSync("data/" + table + ".csv"), {
    trim: true,
    skip_empty_lines: true,
    bom: true,
    relax_column_count: true,
  });
  if (rows.shift()?.join(",") !== columns[table]) throw Error("Unexpected header");
  const seen = new Set<string>();
  let invalid = 0;
  const split = (value: string) => (value ? value.split(";").map((x) => x.trim()) : []);
  const valid = rows.flatMap((row, i) => {
    try {
      const [id, name] = row;
      const years = row[table === "jobs" ? 3 : 4];
      if (!years || row.length !== columns[table].split(",").length || seen.has(id)) throw Error();
      const record =
        table === "jobs"
          ? job({
              job_id: id,
              title: name,
              required_skills: split(row[2]),
              minimum_experience: Number(years),
              preferred_education: row[4],
            })
          : candidate({
              candidate_id: id,
              name,
              education: row[2],
              skills: split(row[3]),
              experience: Number(years),
              certifications: /^(none|null)$/i.test(row[5]) ? [] : split(row[5]),
            });
      seen.add(id);
      return [record];
    } catch {
      invalid++;
      console.error(table, "invalid or duplicate record", i + 1);
      return [];
    }
  });
  console.log(table, { valid: valid.length, invalid });
  if (invalid) process.exitCode = 1;
  return valid;
}

async function run() {
  const seed = process.argv.includes("--seed");
  const records = seed ? [...demo.candidates, ...demo.jobs] : [...read("candidates"), ...read("jobs")];
  if (process.exitCode || !process.argv.includes("--apply")) {
    console.log("Validation only. No records sent.", records.length, "valid.");
    return;
  }
  const token = process.env.IMPORT_CLERK_TOKEN;
  if (!token || !process.env.IMPORT_OWNER_ID) throw Error();
  const owner = await authenticate(token);
  if (owner !== process.env.IMPORT_OWNER_ID) throw Error();
  const db = workspace(owner, token);
  if (seed) {
    const status = await db.setup("status");
    const result = await db.setup("load", status.revision);
    console.log({
      addedCandidates: result.addedCandidates,
      addedJobs: result.addedJobs,
      loaded: result.loaded,
    });
    return;
  }
  let inserted = 0,
    conflicts = 0;
  try {
    for (const row of records) {
      try {
        if ("candidate_id" in row) await db.candidates.save(row, false);
        else await db.jobs.save(row, false);
        inserted++;
      } catch (e) {
        if (!(e instanceof ApiError && e.status === 409)) throw e;
        conflicts++;
        console.warn("Existing ID, skipped record", inserted + conflicts);
      }
    }
  } finally {
    console.log({ inserted, conflicts, remaining: records.length - inserted - conflicts });
  }
}
run().catch((e) => {
  console.error(
    "Import stopped. Check CSV format, owner, session and configuration.",
    e instanceof ApiError ? e.status : "",
  );
  process.exitCode = 1;
});
