import { useState } from "react";
import { BookOpen } from "lucide-react";
import type { Candidate, Job, SkillGapAnalysis } from "../types";
import { demo, param, params, useRequest, useRemote } from "../api";
import { Heading, Missing, Picker, Notice, Count, Bar, List, Empty } from "../ui";

function Courses({ gap, path }: { gap: SkillGapAnalysis; path: string }) {
  const request = useRequest();
  const [busy, set] = useState(false),
    [courses, display] = useState<string[]>([]),
    [error, fail] = useState("");
  async function generate() {
    set(true);
    fail("");
    try {
      display((await request<{ courses: string[] }>(path, { generate: true })).courses);
    } catch (e) {
      fail(e.message);
    } finally {
      set(false);
    }
  }
  return gap.missing_skills.length ? (
    <section className="panel stack">
      <span className="tag hot">Learning catalog</span>
      <h2>Where to start</h2>
      {gap.learning_recommendations.map((s) => (
        <div key={s} className="rule">
          {s}
        </div>
      ))}
      {demo ? null : courses.length ? (
        <>
          <h3>Gemini suggestions</h3>
          <p>Check course details with the provider before enrolling.</p>
          {courses.map((s, i) => (
            <div key={i} className="rule">
              {s}
            </div>
          ))}
        </>
      ) : (
        <>
          <p>For more options, send the missing skill names to Gemini. Your server needs a configured key.</p>
          <button className="action" onClick={generate} disabled={busy}>
            <BookOpen size={17} />
            {busy ? "Finding courses…" : error ? "Retry Gemini suggestions" : "Suggest courses with Gemini"}
          </button>
          <Notice error={error} loading={busy} />
        </>
      )}
    </section>
  ) : (
    <Empty>All required skills match. No courses needed for this role.</Empty>
  );
}
export default function SkillGapView({ jobs, candidates }: { jobs: Job[]; candidates: Candidate[] }) {
  const [person, set] = useState(param("candidate_id")),
    [job, change] = useState(param("job_id"));
  const candidate_id = (candidates.find((c) => c.candidate_id === person) || candidates[0])?.candidate_id;
  const job_id = (jobs.find((j) => j.job_id === job) || jobs[0])?.job_id;
  const path = job_id && candidate_id ? "skill-gap?" + params({ candidate_id, job_id }) : "";
  const result = useRemote<SkillGapAnalysis>(path);
  const gap = result.data;
  return (
    <>
      <Heading title="Skill gaps">
        Compare the required skills with a candidate’s profile and plan what to learn next.
      </Heading>
      {!path ? (
        <Missing people={!candidate_id} roles={!job_id} />
      ) : (
        <>
          <div className="filters">
            <Picker items={candidates} value={candidate_id} set={set} />
            <Picker items={jobs} value={job_id} set={change} />
          </div>
          <Notice {...result} />
          {gap && (
            <div className="split">
              <div className="panel stack">
                <span className="tag hot">Skill coverage</span>
                <h2 style={{ fontSize: "clamp(52px,6vw,110px)" }}>
                  <Count value={gap.match_percentage} />%
                </h2>
                <Bar value={gap.match_percentage} />
                <p>
                  {gap.name} · {gap.job_title}
                </p>
                <h3>Matched skills</h3>
                <List items={gap.matched_skills} />
                <h3>Missing skills</h3>
                <List items={gap.missing_skills} />
                <a className="link" href={"#/ranking?" + params({ job_id })}>
                  See full ranking →
                </a>
              </div>
              <Courses key={path} gap={gap} path={path} />
            </div>
          )}
        </>
      )}
    </>
  );
}
