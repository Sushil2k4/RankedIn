import { useState } from "react";
import { Count, List } from "../ui";
import { params } from "../api";
import type { Candidate, Job } from "../types";
import { evaluateCandidateMatch, projectMatch } from "../match";
import "./career.css";
export function MatchLab({ candidate, job }: { candidate: Candidate; job: Job }) {
  const now = evaluateCandidateMatch(candidate, job);
  const [assumed, select] = useState(now.missing_skills);
  const projected = projectMatch(candidate, job, assumed);
  return (
    <section className="panel stack lab">
      <div className="between">
        <span className="tag hot">Match simulator</span>
        <a className="link" href={"#/ranking?" + params({ job_id: job.job_id })}>
          See full ranking →
        </a>
      </div>
      <h2>
        {candidate.name} · {job.title}
      </h2>
      <div className="meters">
        {[now, projected].map(({ score }, i) => (
          <div key={i}>
            <span className="tag">{i ? "Hypothetical" : "Current"}</span>
            <div className="dial">
              <svg viewBox="0 0 100 100" aria-hidden="true">
                <circle cx="50" cy="50" r="45" pathLength="100" />
                <circle cx="50" cy="50" r="45" pathLength="100" strokeDasharray={score + " 100"} />
              </svg>
              <strong>
                <Count value={score} />
                <small>%</small>
              </strong>
            </div>
          </div>
        ))}
      </div>
      <p>
        Skills {now.breakdown.skills_contrib}/70 · Experience {now.breakdown.experience_contrib}/20 ·
        Education {now.breakdown.education_contrib}/10
      </p>
      <h3>Matched skills · {now.skills_alignment_pct}% coverage</h3>
      <List items={now.matched_skills} />
      {now.missing_skills.length > 0 && (
        <fieldset className="picks">
          <legend>Assume these missing skills</legend>
          {[...new Set(now.missing_skills)].map((skill) => (
            <label key={skill}>
              <input
                type="checkbox"
                checked={assumed.includes(skill)}
                onChange={(e) =>
                  select(e.target.checked ? [...assumed, skill] : assumed.filter((s) => s !== skill))
                }
              />
              {skill}
            </label>
          ))}
        </fieldset>
      )}
      <p aria-live="polite">
        Assuming only the checked skills adds {+(projected.score - now.score).toFixed(1)} points. Experience
        and education stay fixed. Completing a plan never edits the profile or guarantees selection.
      </p>
      {(!now.education_aligned || now.experience_shortfall_yrs > 0) && (
        <p className="rule">
          Separate requirements ·{" "}
          {now.experience_shortfall_yrs > 0 && now.experience_shortfall_yrs + " more years of experience. "}
          {!now.education_aligned && "Preferred education: " + job.preferred_education + "."} Short courses
          cannot close these gaps.
        </p>
      )}
    </section>
  );
}
