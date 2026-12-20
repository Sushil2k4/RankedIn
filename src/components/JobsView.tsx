import { useState } from "react";
import { Plus, ArrowUpRight } from "lucide-react";
import type { Job } from "../types";
import { RecordActions } from "./RecordActions";
import { demo, useRequest, terms, param, params } from "../api";
import { Heading, Notice, List, Empty } from "../ui";

export default function JobsView({ jobs, onAddJob }: { jobs: Job[]; onAddJob: () => void }) {
  const request = useRequest();
  const [open, toggle] = useState(param("add") === "1" || !jobs.length),
    [busy, setBusy] = useState(false);
  const [skills, change] = useState(""),
    [error, fail] = useState(""),
    [added, setAdded] = useState<Job>();
  const [editing, edit] = useState<Job>();
  function editor(open: boolean, job?: Job) {
    edit(job);
    change(job?.required_skills.join(", ") || "");
    fail("");
    setAdded(undefined);
    toggle(open);
    if (open) window.scrollTo(0, 0);
  }
  const required = terms(skills);
  return (
    <>
      <Heading
        title="Job openings"
        actions={
          !demo && (
            <button className="action primary" disabled={busy} onClick={() => editor(!open)}>
              {open ? (
                "Close editor"
              ) : (
                <>
                  New job <Plus size={17} />
                </>
              )}
            </button>
          )
        }
      >
        Define the criteria used to rank each candidate.
      </Heading>
      {!demo && open && (
        <form
          key={editing?.job_id || "new"}
          className="panel stack"
          onSubmit={async (e) => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            const get = (name: string) => String(form.get(name) || "").trim();
            if (!get("id") || !get("title") || !required.length)
              return fail("Enter an ID, a title and at least one skill.");
            fail("");
            setBusy(true);
            try {
              const { job } = await request<{ job: Job }>(
                editing ? "jobs/" + editing.job_id : "jobs",
                {
                  job_id: get("id"),
                  title: get("title"),
                  minimum_experience: Number(get("years")),
                  preferred_education: get("education"),
                  required_skills: required,
                },
                undefined,
                editing ? "PUT" : "POST",
              );
              onAddJob();
              edit(undefined);
              setAdded(job);
              toggle(false);
              change("");
            } catch (e) {
              fail(e.message);
            } finally {
              setBusy(false);
            }
          }}
        >
          <h2>{editing ? "Edit job requirements" : "New job requirements"}</h2>
          <div className="split">
            <label>
              Job ID
              <input
                name="id"
                readOnly={!!editing}
                defaultValue={editing?.job_id}
                maxLength={64}
                pattern="[A-Za-z0-9_\-]+"
                title="Use letters, digits, underscores or hyphens"
                placeholder="ENG-01"
                required
              />
            </label>
            <label>
              Job title
              <input
                name="title"
                defaultValue={editing?.title}
                maxLength={160}
                placeholder="Frontend engineer"
                required
              />
            </label>
            <label>
              Minimum years of experience
              <input
                type="number"
                name="years"
                min="0"
                step="any"
                required
                max={100}
                defaultValue={editing?.minimum_experience ?? 0}
              />
            </label>
            <label>
              Preferred education
              <input
                name="education"
                defaultValue={editing?.preferred_education}
                maxLength={300}
                placeholder="Any"
                list="degrees"
              />
            </label>
            <datalist id="degrees">
              {["Any", "High School", "Bachelor", "Master", "PhD"].map((d) => (
                <option key={d}>{d}</option>
              ))}
            </datalist>
          </div>
          <label>
            <span className="between">
              Required skills<span>{skills.length} characters</span>
            </span>
            <textarea
              value={skills}
              onChange={(e) => change(e.target.value)}
              placeholder="React, TypeScript, CSS"
              required
            />
            Separate skills with commas, semicolons or line breaks.
          </label>
          <List items={required} empty="Your skill list will appear here." />
          <Notice error={error} />
          <div className="actions">
            <button className="action primary" disabled={busy}>
              {busy ? "Saving…" : "Save job"}
            </button>
          </div>
        </form>
      )}
      {added && (
        <div className="success" role="status">
          {added.title} saved.
        </div>
      )}
      <div className="between" style={{ marginBlock: "28px" }}>
        <h2>All roles</h2>
        <span className="tag">{jobs.length} total</span>
      </div>
      {jobs.map((j) => (
        <article key={j.job_id} className="rule stack">
          <div className="between">
            <div>
              <span className="tag hot">{j.job_id}</span>
              <h3>{j.title}</h3>
              <p>
                {j.minimum_experience} years minimum · {j.preferred_education}
              </p>
            </div>
            <a className="action" href={"#/ranking?" + params({ job_id: j.job_id })}>
              Rank candidates <ArrowUpRight size={16} />
            </a>
          </div>
          <List items={j.required_skills} />
          {!demo && !busy && (
            <RecordActions
              path={"jobs/" + j.job_id}
              label={j.title}
              edit={() => editor(true, j)}
              refresh={() => {
                editor(false);
                onAddJob();
              }}
            />
          )}
        </article>
      ))}
      {!jobs.length && <Empty>Create your first role using the job editor.</Empty>}
    </>
  );
}
