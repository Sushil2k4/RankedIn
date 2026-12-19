import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { Candidate, ResumeScore } from "../types";
import { params, useRemote } from "../api";
import { Empty, Notice, List, Bar } from "../ui";

function Details({ person }: { person: Candidate }) {
  const query = params({ candidate_id: person.candidate_id });
  const result = useRemote<ResumeScore>("resume-score?" + query);
  const score = result.data;
  return (
    <div className="split panel">
      <div className="stack">
        <h3>Skills</h3>
        <List items={person.skills} />
        <h3>Certifications</h3>
        <List items={person.certifications} />
        <div className="actions">
          <a className="action" href={"#/recommend?" + query}>
            Job matches
          </a>
          <a className="link" href={"#/skill-gap?" + query}>
            Skill gaps →
          </a>
        </div>
      </div>
      <div className="stack">
        <Notice {...result} />
        {score && (
          <>
            <h3>Resume strength · {score.score}/100</h3>
            <p>
              {score.rating} · {score.summary}
            </p>
            {Object.entries(score.breakdown).map(([key, value]) => (
              <Bar
                key={key}
                label={key}
                value={value}
                max={key === "skills" ? 40 : key === "experience" ? 30 : 15}
              />
            ))}
            {score.suggestions.map((s) => (
              <p key={s}>{s}</p>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
function Person({ person }: { person: Candidate }) {
  const [open, set] = useState(false);
  return (
    <article className="rule">
      <button
        className="between"
        aria-expanded={open}
        style={{ width: "100%", textAlign: "left", paddingBottom: open ? 16 : 0 }}
        onClick={() => set(!open)}
      >
        <span>
          <span className="tag hot">{person.candidate_id}</span>
          <br />
          <strong>{person.name}</strong> · {person.experience} yrs
          <br />
          <span className="muted">{person.education}</span>
        </span>
        <span className="actions">
          {person.skills.length} skills <ChevronDown size={17} style={{ rotate: open ? "180deg" : "0deg" }} />
        </span>
      </button>
      {open ? (
        <Details person={person} />
      ) : (
        <div style={{ marginTop: 14 }}>
          <List items={person.skills.slice(0, 6)} empty="No skills listed" />
        </div>
      )}
    </article>
  );
}
export function People({ items }: { items: Candidate[] }) {
  return items.length ? (
    <>
      {items.map((person) => (
        <Person key={person.candidate_id} person={person} />
      ))}
    </>
  ) : (
    <Empty>No candidates match these filters.</Empty>
  );
}
