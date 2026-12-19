import { useState } from "react";
import type { Candidate, JobRecommendation } from "../types";
import { param, params, useRemote } from "../api";
import { Heading, Notice, Missing, List, Picker, Count, Bar } from "../ui";
export default function RecommendationsView({ candidates }: { candidates: Candidate[] }) {
  const [id, set] = useState(param("candidate_id"));
  const candidate_id = (candidates.find((c) => c.candidate_id === id) || candidates[0])?.candidate_id;
  const result = useRemote<JobRecommendation[]>(
    candidate_id ? "recommender?" + params({ candidate_id }) : "",
  );
  return (
    <>
      <Heading title="Job matches">
        Compare openings for one candidate, ordered by weighted match score.
      </Heading>
      {!candidate_id ? (
        <Missing people />
      ) : (
        <div className="stack">
          <Picker items={candidates} value={candidate_id} set={set} />
          <Notice {...result} />
          {result.data?.length === 0 && <Missing roles />}
          {result.data?.map((role, i) => (
            <article key={role.job_id} className="rule split">
              <div className="stack">
                <div className="tag hot">
                  0{i + 1} / {role.job_id}
                </div>
                <h2>{role.title}</h2>
                <p>
                  {role.minimum_experience} years minimum · {role.preferred_education}
                </p>
                <h3>
                  <Count value={role.score} /> / 100
                </h3>
                <Bar value={role.score} />
              </div>
              <div className="stack">
                <h3>Matched skills</h3>
                <List items={role.matched_skills} />
                <h3>Missing skills</h3>
                <List items={role.missing_skills} />
                <a className="action" href={"#/skill-gap?" + params({ candidate_id, job_id: role.job_id })}>
                  Explore skill gaps →
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
