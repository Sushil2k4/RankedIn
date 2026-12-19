import type { RankedCandidate } from "../types";
import { Leaderboard } from "../components/Leaderboard";

// Illustrative scores for the displayed two-skill role, isolated from the user's workspace.
const examples: [string, number, string[], number, number, number, number][] = [
  ["Example A", 5, ["Python", "React"], 100, 70, 20, 10],
  ["Example B", 4, ["Python"], 65, 35, 20, 10],
  ["Example C", 2, ["React"], 50, 35, 10, 5],
];
const rows: RankedCandidate[] = examples.map(
  ([name, experience, skills, score, skills_contrib, experience_contrib, education_contrib], i) => ({
    name,
    candidate_id: name,
    rank: i + 1,
    education: i === 2 ? "Bachelor" : "Master",
    experience,
    skills,
    certifications: [],
    match_details: {
      score,
      matched_skills: skills,
      missing_skills: ["Python", "React"].filter((s) => !skills.includes(s)),
      skills_alignment_pct: skills.length * 50,
      education_aligned: i !== 2,
      experience_shortfall_yrs: Math.max(0, 4 - experience),
      breakdown: { skills_contrib, experience_contrib, education_contrib },
    },
  }),
);
export default function Showcase() {
  return (
    <section className="showcase">
      <div className="tag">Interactive preview / Synthetic data</div>
      <h2>
        Read between <em>the ranks.</em>
      </h2>
      <div className="browser-frame">
        <div className="frame-top">
          <span aria-hidden="true">● ● ●</span> RankedIn / Candidate rankings
        </div>
        <div className="example">
          <h3>Software engineer</h3>
          <p>Python · React · 4 years · Master’s degree</p>
          <p>Open a profile to see the score breakdown.</p>
          <Leaderboard rows={rows} />
        </div>
      </div>
    </section>
  );
}
