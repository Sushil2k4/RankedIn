import { useState } from "react";
import type { LibraryItem, Roadmap } from "../career";
import { useRemote, useRequest, params } from "../api";
import { Heading, Notice } from "../ui";
import StudyPlan from "./StudyPlan";
export function Library({ version }: { version: number }) {
  const [page, set] = useState(0);
  const result = useRemote<LibraryItem[]>("roadmaps?offset=" + page * 12, version);
  return (
    <details className="panel" style={{ marginBottom: 24 }}>
      <summary style={{ cursor: "pointer" }}>Saved roadmaps</summary>
      <Notice {...result} />
      {result.data?.length === 0 && <p>No saved plans on this page.</p>}
      {result.data?.map((item) => (
        <a key={item.id} className="between rule" href={"#/skill-gap?" + params({ plan: item.id })}>
          {item.candidate_id} · {item.title}
          <span className="muted">{new Date(item.created_at).toLocaleDateString()} ↗</span>
        </a>
      ))}
      <div className="actions">
        {page > 0 && (
          <button className="link" onClick={() => set(page - 1)}>
            Previous
          </button>
        )}
        {result.data?.length === 12 && (
          <button className="link" onClick={() => set(page + 1)}>
            Next
          </button>
        )}
      </div>
    </details>
  );
}
export function SavedPlan({ id }: { id: string }) {
  const result = useRemote<Roadmap>("roadmaps/" + encodeURIComponent(id));
  const [updated, set] = useState<Roadmap>(),
    [error, fail] = useState(""),
    [busy, wait] = useState(false);
  const plan = updated || result.data;
  const request = useRequest();
  async function remove() {
    if (!confirm("Delete this saved roadmap and all its progress?")) return;
    wait(true);
    try {
      await request("roadmaps/" + plan.id, undefined, undefined, "DELETE");
      location.hash = "/skill-gap";
    } catch (e) {
      fail(e.message);
      wait(false);
    }
  }
  return (
    <>
      <Heading title="Saved roadmap">
        A snapshot of the original requirements and skills. Changes or removal of the source records leave
        this plan intact.
      </Heading>
      <div className="actions">
        <a className="action" href="#/skill-gap">
          Back to Career Intelligence
        </a>
        {plan && (
          <>
            <a
              className="link"
              href={"#/skill-gap?" + params({ candidate_id: plan.candidate_id, job_id: plan.job_id })}
            >
              Review current records ↗
            </a>
            <button disabled={busy} className="link" onClick={remove}>
              Delete roadmap
            </button>
          </>
        )}
      </div>
      <Notice {...result} />
      <Notice error={error} />
      {plan && (
        <>
          <p>
            Candidate {plan.candidate_id} · Role {plan.job_id} ·{" "}
            {new Date(plan.created_at).toLocaleDateString()}
          </p>
          <StudyPlan plan={plan} change={set} refresh={() => {}} />
        </>
      )}
    </>
  );
}
