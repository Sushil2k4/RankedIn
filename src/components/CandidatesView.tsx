import { useState } from "react";
import { Plus } from "lucide-react";
import { demo, param } from "../api";
import type { Candidate } from "../types";
import { Heading, Missing } from "../ui";
import ProfileForm from "./ProfileForm";
import { People } from "./People";

export default function CandidatesView({
  candidates,
  onAddCandidate,
}: {
  candidates: Candidate[];
  onAddCandidate: () => void;
}) {
  const [add, toggle] = useState(param("add") === "1"),
    [saved, set] = useState("");
  const [query, search] = useState(""),
    [exp, years] = useState(""),
    [edu, degree] = useState(""),
    [sort, order] = useState("name");
  const rows = candidates
    .filter((c) => {
      const n = c.experience;
      const level = /ph\.?d|doctor/i.test(c.education)
        ? "PhD"
        : /master|m\.?s\.|m\.tech|mba/i.test(c.education)
          ? "Master"
          : /bachelor|b\.[as]\.|b\.tech/i.test(c.education)
            ? "Bachelor"
            : "Other";
      return (
        (!exp || exp === (n <= 2 ? "Junior" : n < 6 ? "Mid-level" : "Senior")) &&
        (!edu || level === edu) &&
        [c.name, c.candidate_id, c.education, ...c.skills, ...c.certifications]
          .join(" ")
          .toLowerCase()
          .includes(query.trim().toLowerCase())
      );
    })
    .sort((a, b) => {
      const key = sort.replace("-", "") as "experience" | "candidate_id" | "name";
      return (
        (sort.startsWith("-") ? -1 : 1) *
        (key === "experience"
          ? a.experience - b.experience
          : String(a[key]).localeCompare(String(b[key]), undefined, { numeric: true }))
      );
    });
  return (
    <>
      <Heading
        title="Candidates"
        actions={
          !demo && (
            <button className="action primary" onClick={() => toggle(!add)}>
              {add ? (
                "Cancel"
              ) : (
                <>
                  Add manually <Plus size={17} />
                </>
              )}
            </button>
          )
        }
      >
        Open a profile to see all skills, certifications and resume strength.
      </Heading>
      {!demo && add && (
        <div className="panel">
          <ProfileForm
            onSaved={(c) => {
              toggle(false);
              onAddCandidate();
              set(c.name);
            }}
          />
        </div>
      )}
      {saved && (
        <div className="success" role="status">
          {saved} added.
        </div>
      )}
      <div className="filters">
        <label>
          Find candidates
          <input
            type="search"
            placeholder="Name, ID or skill"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        <label>
          Experience
          <select value={exp} onChange={(e) => years(e.target.value)}>
            <option value="">All levels</option>
            <option value="Junior">Up to 2 years</option>
            <option value="Mid-level">Over 2, under 6</option>
            <option value="Senior">6+ years</option>
          </select>
        </label>
        <label>
          Education
          <select value={edu} onChange={(e) => degree(e.target.value)}>
            <option value="">All degrees</option>
            {["PhD", "Master", "Bachelor", "Other"].map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </label>
        <label>
          Sort by
          <select value={sort} onChange={(e) => order(e.target.value)}>
            {[
              ["name", "Name"],
              ["candidate_id", "ID"],
              ["experience", "Experience"],
            ].flatMap(([key, label]) =>
              ["", "-"].map((dir) => (
                <option value={dir + key} key={dir + key}>
                  {label} {dir ? "↓" : "↑"}
                </option>
              )),
            )}
          </select>
        </label>
      </div>
      <div className="between" style={{ marginBlock: 24 }}>
        <span className="tag">{rows.length} profiles</span>
        {!demo && (
          <a className="link" href="#/upload">
            Import a resume →
          </a>
        )}
      </div>
      {!candidates.length ? <Missing people /> : <People items={rows} refresh={onAddCandidate} />}
    </>
  );
}
