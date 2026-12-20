import { useState } from "react";
import { ArrowUpRight, Check, Bookmark } from "lucide-react";
import type { Roadmap } from "../career";
import { demo, useRequest } from "../api";
import { Notice, Bar, List } from "../ui";
import "./career.css";
export default function StudyPlan({
  plan,
  change,
  refresh,
}: {
  plan: Roadmap;
  change: (v: Roadmap) => void;
  refresh: () => void;
}) {
  const { prefs, outline, match, resources, completed } = plan;
  const request = useRequest();
  const [busy, set] = useState(false),
    [error, fail] = useState(""),
    [filter, show] = useState("");
  const done = outline.timeline.filter((_, i) => completed.includes("week-" + (i + 1))).length;
  async function save(key?: string) {
    if (busy) return;
    const next = !key
      ? completed
      : completed.includes(key)
        ? completed.filter((c) => c !== key)
        : [...completed, key];
    set(true);
    fail("");
    try {
      change(
        await request<Roadmap>(
          "roadmaps/" + plan.id,
          { completed: next, updated_at: plan.updated_at },
          undefined,
          "PATCH",
        ),
      );
      refresh();
    } catch (e) {
      fail(e.message);
    } finally {
      set(false);
    }
  }
  const tick = (key: string, label: string) =>
    plan.saved && (
      <label className="tick">
        <input type="checkbox" disabled={busy} checked={completed.includes(key)} onChange={() => save(key)} />
        {label}
      </label>
    );
  return (
    <article className="study stack">
      <div className="panel stack">
        <div className="between">
          <span className="tag hot">
            {plan.source} · {prefs.weeks} weeks / {prefs.hours * prefs.weeks} hours
          </span>
          {plan.id && !plan.saved && (
            <button className="action primary" disabled={busy} onClick={() => save()}>
              <Bookmark size={17} />
              Save Roadmap
            </button>
          )}
          {plan.saved && (
            <span role="status">
              <Check size={16} /> Saved · {done}/{prefs.weeks} weeks ·{" "}
              {resources.filter((r) => completed.includes(r.id)).length} resources complete
            </span>
          )}
        </div>
        {plan.notice && <p role="status">{plan.notice}</p>}
        <h2>
          {plan.title} · {match.score}% at creation
        </h2>
        <p>
          {outline.summary} {outline.strengths}
        </p>
        <div className="split">
          <div>
            <h3>Matched skills</h3>
            <List items={match.matched_skills} />
          </div>
          <div>
            <h3>Missing at creation</h3>
            <List items={match.missing_skills} />
          </div>
        </div>
        {plan.saved ? (
          <Bar value={Math.round((done * 100) / prefs.weeks)} label="Weekly progress" />
        ) : demo ? (
          <a className="link" href="/sign-up">
            Create an account to personalize and track this plan ↗
          </a>
        ) : (
          <p>Save the plan to track practice and resources. Drafts are temporary.</p>
        )}
        <Notice error={error} />
      </div>
      <h2>Learning priorities</h2>
      <div className="tiles">
        {outline.priorities.map((p, i) => (
          <section className="panel stack" key={p.gap}>
            <span className="tag hot">
              0{i + 1} / {match.missing_skills[p.gap]}
            </span>
            <h3>{p.objective}</h3>
            <p>Before you start · {p.prerequisite}</p>
            <p>{p.reason}</p>
            <a
              className="link"
              href={resources.find((r) => r.id === p.resource)?.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              {resources.find((r) => r.id === p.resource)?.title} ↗
            </a>
          </section>
        ))}
      </div>
      <div className="split">
        <section className="panel stack">
          <h2>Weekly milestones</h2>
          {outline.timeline.map((week, i) => (
            <div className="step stack" key={i}>
              <details open={i === 0 || undefined}>
                <summary>
                  Week {i + 1} · {match.missing_skills[week.gap]} · {week.hours}h
                </summary>
                <p>{week.milestone}</p>
                <p>Checkpoint · {week.checkpoint}</p>
              </details>
              {tick("week-" + (i + 1), "Complete week " + (i + 1))}
            </div>
          ))}
        </section>
        <section className="panel stack capstone">
          <span className="tag hot">Final project</span>
          <h2>{outline.project}</h2>
          <p>Expected outcome · {outline.outcome}</p>
          <p>
            Use selected sections within your time budget. The links below are alternatives. Exams and full
            certificates may require additional study.
          </p>
        </section>
      </div>
      <div className="between">
        <h2>Learning resources</h2>
        <label>
          Resource type
          <select value={filter} onChange={(e) => show(e.target.value)}>
            <option value="">All formats</option>
            {[...new Set(resources.map((r) => r.kind))].map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="tiles">
        {resources
          .filter((r) => !filter || r.kind === filter)
          .map((r) => (
            <section key={r.id} className="panel stack">
              <span className="tag hot">
                {r.skill} / {r.checked ? r.kind : "Provider search"}
              </span>
              <h3>
                <a href={r.url} target="_blank" rel="noopener noreferrer">
                  {r.title} <ArrowUpRight size={17} />
                </a>
              </h3>
              <p>
                {r.provider} · {r.level} · {r.price === "Unknown" ? "Pricing unknown" : r.price}
                {r.duration && " · " + r.duration}
                {r.certificate && " · " + r.certificate}
              </p>
              <p>{r.reason}</p>
              <small className="muted">
                {r.checked ? "Destination checked " + r.checked : "Search results are unverified"}
              </small>
              {tick(r.id, "Complete resource · " + r.title)}
            </section>
          ))}
      </div>
    </article>
  );
}
