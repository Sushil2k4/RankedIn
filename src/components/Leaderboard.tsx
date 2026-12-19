import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { RankedCandidate } from "../types";
import { params } from "../api";
import { Bar, Count, List } from "../ui";
import "./leaderboard.css";

export function Breakdown({ row, job }: { row: RankedCandidate; job?: string }) {
  const d = row.match_details,
    b = d.breakdown;
  return (
    <div className="evidence">
      <Bar value={b.skills_contrib} label="Skills" max={70} />
      <Bar value={b.experience_contrib} label="Experience" max={20} />
      <Bar value={b.education_contrib} label="Education" max={10} />
      <div>
        <h4>Matched · {d.skills_alignment_pct}%</h4>
        <List items={d.matched_skills} />
      </div>
      <div>
        <h4>Missing</h4>
        <List items={d.missing_skills} />
      </div>
      <div>
        <p>
          {row.experience} years ·{" "}
          {d.experience_shortfall_yrs ? d.experience_shortfall_yrs + " years short" : "Minimum met"}
        </p>
        <p>
          {row.education} · {d.education_aligned ? "Preference met" : "Below preference"}
        </p>
      </div>
      {job && (
        <a className="link" href={"#/skill-gap?" + params({ job_id: job, candidate_id: row.candidate_id })}>
          Learning options →
        </a>
      )}
    </div>
  );
}
export function Leaderboard({
  rows,
  job,
  selected = [],
  toggle,
}: {
  rows: RankedCandidate[];
  job?: string;
  selected?: string[];
  toggle?: (id: string) => void;
}) {
  const [open, show] = useState("");
  return (
    <div className="board">
      <div className="board-grid tag">
        <span>Rank</span>
        <span>Candidate</span>
        <span>Matched</span>
        <span>Score / 100</span>
        <span>{toggle ? "Compare" : ""}</span>
      </div>
      {rows.map((row) => {
        const { candidate_id: id, match_details: d } = row;
        const expanded = open === id;
        return (
          <div key={id} className="board-item">
            <div className="board-grid">
              <button
                className={toggle ? "" : "full-row"}
                aria-expanded={expanded}
                onClick={() => show(expanded ? "" : id)}
              >
                <span className="position">{String(row.rank).padStart(2, "0")}</span>
                <span className="ident">
                  <strong>{row.name}</strong>
                  <small>
                    {row.experience} years · {row.education}
                  </small>
                </span>
                <span className="hits">
                  {d.matched_skills.length} / {d.missing_skills.length + d.matched_skills.length}
                </span>
                <span className="grade">
                  <Count value={d.score} />
                  <Bar value={d.score} />
                </span>
                {!toggle && <ChevronDown aria-hidden="true" size={16} />}
              </button>
              {toggle && (
                <div>
                  <input
                    type="checkbox"
                    aria-label={"Compare " + row.name}
                    checked={selected.includes(id)}
                    disabled={!selected.includes(id) && selected.length === 2}
                    onChange={() => toggle(id)}
                  />
                </div>
              )}
            </div>
            {expanded && <Breakdown row={row} job={job} />}
          </div>
        );
      })}
    </div>
  );
}
