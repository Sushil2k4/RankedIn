import { useEffect, useState, type ReactNode } from "react";
import type { Candidate, Job } from "./types";
import { ArrowUpRight, RotateCw } from "lucide-react";

export function Heading({
  title,
  children,
  actions,
}: {
  title: string;
  children: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="heading">
      <div>
        <h1>{title}</h1>
        <p>{children}</p>
      </div>
      {actions}
    </header>
  );
}
export function Notice({ error, loading, retry }: { error?: string; loading?: boolean; retry?: () => void }) {
  if (error)
    return (
      <div role="alert" className="alert">
        {error}{" "}
        {retry && (
          <button className="link" onClick={retry}>
            Retry <RotateCw size={15} />
          </button>
        )}
      </div>
    );
  if (loading)
    return (
      <div className="pending" role="status">
        Loading…
      </div>
    );
  return null;
}
export function Empty({ children, to, label }: { children: ReactNode; to?: string; label?: string }) {
  return (
    <div className="empty">
      <p>{children}</p>
      {to && (
        <a className="link" href={"#/" + to}>
          {label} <ArrowUpRight size={16} />
        </a>
      )}
    </div>
  );
}
export function List({ items, empty = "None" }: { items: string[]; empty?: string }) {
  return items.length ? (
    <div className="terms">
      {items.map((s, i) => (
        <span key={i}>{s}</span>
      ))}
    </div>
  ) : (
    <span className="muted">{empty}</span>
  );
}
export function Count({ value }: { value: number }) {
  const [n, set] = useState(value);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) {
      set(value);
      return;
    }
    let id = 0;
    const start = performance.now();
    function update(now: number) {
      const k = Math.min(1, Math.max(0, (now - start) / 320));
      set(k === 1 ? value : Math.floor(value * (1 - (1 - k) ** 3)));
      if (k < 1) id = requestAnimationFrame(update);
    }
    id = requestAnimationFrame(update);
    return () => cancelAnimationFrame(id);
  }, [value]);
  return (
    <>
      <span aria-hidden="true">{n}</span>
      <span className="sr">{value}</span>
    </>
  );
}
export function Bar({ value, max = 100, label }: { value: number; max?: number; label?: string }) {
  return (
    <div className="bar-row">
      {label && (
        <div className="between">
          <span>{label}</span>
          <strong>
            {value} / {max}
          </strong>
        </div>
      )}
      <div className="bar" aria-hidden="true">
        <i style={{ width: Math.max(0, Math.min(100, (100 * value) / max)) + "%" }} />
      </div>
    </div>
  );
}
export function Picker({
  value,
  set,
  items,
}: {
  value: string;
  set: (id: string) => void;
  items: Candidate[] | Job[];
}) {
  const job = items.length && "job_id" in items[0];
  return (
    <label>
      {job ? "Job opening" : "Candidate"}
      <select value={value} onChange={(e) => set(e.target.value)}>
        {items.map((item: Candidate | Job) => {
          const [id, name] = "job_id" in item ? [item.job_id, item.title] : [item.candidate_id, item.name];
          return (
            <option key={id} value={id}>
              {name} · {id}
            </option>
          );
        })}
      </select>
    </label>
  );
}
export function Missing({ people, roles }: { people?: boolean; roles?: boolean }) {
  if (people)
    return (
      <Empty to="upload" label="Add a resume">
        Add a candidate to get started.
      </Empty>
    );
  if (roles)
    return (
      <Empty to="jobs" label="Create job">
        Create a job to start matching.
      </Empty>
    );
  return null;
}
