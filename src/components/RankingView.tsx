import { useEffect, useRef, useState } from "react";
import { Columns2 } from "lucide-react";
import { param, params, useRemote } from "../api";
import { Heading, Notice, Missing, Empty, Picker } from "../ui";
import type { RankedCandidate, Job } from "../types";
import { Leaderboard, Breakdown } from "./Leaderboard";

export default function RankingView({ jobs }: { jobs: Job[] }) {
  const [id, change] = useState(param("job_id"));
  const job = jobs.find((j) => j.job_id === id) || jobs[0];
  const results = useRemote<RankedCandidate[]>(job ? "rank?" + params({ job_id: job.job_id }) : "");
  const [filter, search] = useState(""),
    [min, limit] = useState(""),
    [sort, order] = useState("rank");
  const [ids, set] = useState<string[]>(() =>
    Array.from(
      new Set(
        param("compare")
          .split(",")
          .filter((id) => /^[a-zA-Z0-9_-]{1,64}$/.test(id)),
      ),
    ).slice(0, 2),
  );
  // Opaque selection only. Recompute ranks from authorized records when a bookmark is opened.
  useEffect(() => {
    if (!results.data) return;
    const valid = ids.filter((id) => results.data.some((row) => row.candidate_id === id));
    if (valid.length !== ids.length) set(valid);
    if (job)
      history.replaceState(
        history.state,
        "",
        "#/ranking?" +
          params({ job_id: job.job_id, ...(valid.length === 2 ? { compare: valid.join(",") } : {}) }),
      );
  }, [results.data, job, ids]);
  const pool = results.data || [];
  const rows = pool
    .filter(
      (r) =>
        r.match_details.score >= Number(min) &&
        [r.name, r.candidate_id, ...r.skills].join(" ").toLowerCase().includes(filter.trim().toLowerCase()),
    )
    .sort((a, b) =>
      sort === "rank"
        ? a.rank - b.rank
        : sort === "name"
          ? a.name.localeCompare(b.name)
          : b.experience - a.experience,
    );
  const sideBySide = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ids.length === 2)
      sideBySide.current?.scrollIntoView({
        block: "start",
        behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "instant" : "smooth",
      });
  }, [ids, results.data]);
  const compare = pool.filter((r) => ids.includes(r.candidate_id));
  return (
    <>
      <Heading title="Candidate rankings">
        See what contributes to each match. Select two profiles to compare them. Bookmark the comparison to
        reopen it with current scores.
      </Heading>
      {!job ? (
        <Missing roles />
      ) : (
        <>
          <div className="panel split">
            <Picker
              value={job.job_id}
              items={jobs}
              set={(v) => {
                change(v);
                set([]);
                search("");
                limit("");
              }}
            />
            <div>
              <div className="tag hot">
                {job.minimum_experience} years minimum · {job.preferred_education}
              </div>
              <p style={{ marginTop: 10 }}>{job.required_skills.join(" · ") || "No required skills"}</p>
            </div>
          </div>
          <Notice {...results} />
          {results.data &&
            (pool.length ? (
              <>
                <div className="filters">
                  <label>
                    Find a candidate
                    <input
                      type="search"
                      placeholder="Name, ID or skill"
                      value={filter}
                      onChange={(e) => search(e.target.value)}
                    />
                  </label>
                  <label>
                    Minimum score
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={min}
                      placeholder="0"
                      onChange={(e) => limit(e.target.value)}
                    />
                  </label>
                  <label>
                    Order by
                    <select value={sort} onChange={(e) => order(e.target.value)}>
                      <option value="rank">Best match</option>
                      <option value="experience">Most experience</option>
                      <option value="name">Name</option>
                    </select>
                  </label>
                </div>
                <div className="between rule">
                  <h2>
                    {rows.length} of {pool.length} profiles
                  </h2>
                  <div className="actions">
                    <Columns2 size={17} />
                    <span aria-live="polite">Compare {ids.length}/2</span>
                    {ids.length > 0 && (
                      <button className="link hot" onClick={() => set([])}>
                        Clear
                      </button>
                    )}
                  </div>
                </div>
                {compare.length === 2 && (
                  <div className="compare" ref={sideBySide} style={{ scrollMarginTop: 130 }}>
                    {compare.map((row) => (
                      <article key={row.candidate_id}>
                        <header>
                          <span className="tag">Rank {row.rank}</span>
                          <h3>{row.name}</h3>
                          <div className="score">{row.match_details.score}</div>
                        </header>
                        <Breakdown row={row} job={job.job_id} />
                      </article>
                    ))}
                  </div>
                )}
                {rows.length ? (
                  <Leaderboard
                    rows={rows}
                    job={job.job_id}
                    selected={ids}
                    toggle={(id) => set(ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id])}
                  />
                ) : (
                  <Empty>No scores match these filters.</Empty>
                )}
              </>
            ) : (
              <Missing people />
            ))}
        </>
      )}
    </>
  );
}
