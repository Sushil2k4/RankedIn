import { Library, SavedPlan } from "./Library";
import { useState } from "react";
import { Sparkles } from "lucide-react";
import type { Candidate, Job } from "../types";
import { defaults, durations, kinds, levels, type Preferences, type Roadmap } from "../career";
import { demo, param, params, useRequest, useRemote } from "../api";
import { Heading, Missing, Notice, Picker, Empty } from "../ui";
import { MatchLab } from "./MatchLab";
import StudyPlan from "./StudyPlan";
import { evaluateCandidateMatch } from "../match";
function Planner({ candidate, job, refresh }: { candidate: Candidate; job: Job; refresh: () => void }) {
  const path = "skill-gap?" + params({ candidate_id: candidate.candidate_id, job_id: job.job_id });
  const result = useRemote<{ sample?: Roadmap }>(demo ? path : "");
  const [prefs, set] = useState<Preferences>({
    ...defaults,
    level: candidate.experience >= 5 ? "Advanced" : candidate.experience >= 2 ? "Intermediate" : "Beginner",
  });
  const [generated, change] = useState<Roadmap>(),
    [busy, wait] = useState(false),
    [error, fail] = useState("");
  const plan = demo ? result.data?.sample : generated;
  const request = useRequest();
  const gaps = evaluateCandidateMatch(candidate, job).missing_skills;
  async function generate() {
    wait(true);
    fail("");
    try {
      change(await request<Roadmap>(path, { roadmap: true, preferences: prefs, regenerate: !!generated }));
    } catch (e) {
      fail(e.message);
    } finally {
      wait(false);
    }
  }
  return (
    <>
      <div className="split">
        <MatchLab candidate={candidate} job={job} />
        {!gaps.length ? (
          <Empty>All required skills match. Review experience and education separately.</Empty>
        ) : demo ? (
          <section className="panel stack">
            <span className="tag hot">Illustrative demo</span>
            <h2>A sample learning roadmap</h2>
            <p>
              Preview a four-week plan below. Sign in to personalize weekly hours, generate with Gemini and
              save your progress.
            </p>
            <a className="action primary" href="/sign-up">
              Create Account ↗
            </a>
            <Notice {...result} />
          </section>
        ) : (
          <form
            className="panel stack"
            onSubmit={(e) => {
              e.preventDefault();
              generate();
            }}
          >
            <span className="tag hot">Career Intelligence</span>
            <h2>Design a study plan</h2>
            <div className="filters">
              <label>
                Hours per week
                <input
                  type="number"
                  min={1}
                  max={40}
                  required
                  value={prefs.hours || ""}
                  onChange={(e) => set({ ...prefs, hours: Number(e.target.value) })}
                />
              </label>
              <label>
                Duration
                <select
                  value={prefs.weeks}
                  onChange={(e) => set({ ...prefs, weeks: Number(e.target.value) })}
                >
                  {durations.map((n) => (
                    <option key={n} value={n}>
                      {n} weeks
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Study level
                <select
                  value={prefs.level}
                  onChange={(e) => set({ ...prefs, level: e.target.value as Preferences["level"] })}
                >
                  {levels.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
            </div>
            <fieldset className="picks">
              <legend>Preferred resources</legend>
              {kinds.map((k) => (
                <label key={k}>
                  <input
                    type="checkbox"
                    checked={prefs.formats.includes(k)}
                    onChange={(e) =>
                      set({
                        ...prefs,
                        formats: e.target.checked
                          ? [...prefs.formats, k]
                          : prefs.formats.filter((v) => v !== k),
                      })
                    }
                  />
                  {k}
                </label>
              ))}
              <label>
                <input
                  type="checkbox"
                  checked={prefs.paid}
                  onChange={(e) => set({ ...prefs, paid: e.target.checked })}
                />{" "}
                Include paid options
              </label>
            </fieldset>
            <p>
              {prefs.hours * prefs.weeks} hours available. We prioritize a manageable subset of actual gaps.
              Paid exams require opt-in. Gemini receives recognized skill labels and study preferences only.
            </p>
            <button className="action primary" disabled={busy}>
              <Sparkles size={17} />
              {busy
                ? "Preparing your plan…"
                : generated
                  ? "Regenerate Roadmap"
                  : "Generate AI Learning Roadmap"}
            </button>
            <Notice error={error} loading={busy} />
          </form>
        )}
      </div>
      {plan && <StudyPlan key={plan.id || path} plan={plan} change={change} refresh={refresh} />}
    </>
  );
}
export default function SkillGapView({ jobs, candidates }: { jobs: Job[]; candidates: Candidate[] }) {
  const [person, set] = useState(param("candidate_id")),
    [role, change] = useState(param("job_id"));
  const [version, bump] = useState(0);
  const plan = param("plan");
  if (!demo && plan) return <SavedPlan id={plan} />;
  const candidate = candidates.find((c) => c.candidate_id === person) || candidates[0];
  const job = jobs.find((j) => j.job_id === role) || jobs[0];
  return (
    <>
      <Heading title="Career Intelligence">
        Explore skill gaps and plan your next project. Rankings support human review. Learning plans are
        separate from hiring decisions.
      </Heading>
      {!demo && <Library version={version} />}
      {!candidate || !job ? (
        <Missing people={!candidate} roles={!job} />
      ) : (
        <>
          <div className="filters">
            <Picker items={candidates} value={candidate.candidate_id} set={set} />
            <Picker items={jobs} value={job.job_id} set={change} />
          </div>
          <Planner
            key={candidate.candidate_id + ":" + job.job_id}
            candidate={candidate}
            job={job}
            refresh={() => bump((n) => n + 1)}
          />
        </>
      )}
    </>
  );
}
