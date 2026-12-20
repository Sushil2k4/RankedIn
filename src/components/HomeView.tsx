import { ArrowUpRight, FileUp } from "lucide-react";
import type { TalentAnalytics, Job } from "../types";
import { Count, Bar, Empty } from "../ui";
import { demo, params } from "../api";
import "./overview.css";
export default function HomeView({ analytics, jobs }: { analytics: TalentAnalytics | null; jobs: Job[] }) {
  if (!analytics) return null;
  return (
    <>
      <section className="welcome">
        <div className="tag hot">Recruitment workspace</div>
        <h1>Talent overview</h1>
        <div className="actions">
          {!demo && (
            <a className="action primary" href="#/upload">
              Import resume <FileUp size={17} />
            </a>
          )}
          {!demo && !jobs.length && <a className="action" href="#/jobs?add=1">Create your first job opening</a>}
          {!jobs.length && <a className="link" href="#/about">Explore the ranking engine</a>}
          <a className={demo ? "action primary" : "action"} href="#/ranking">
            View rankings <ArrowUpRight size={17} />
          </a>
        </div>
        <svg viewBox="0 0 460 250" aria-hidden="true">
          {Array.from({ length: 72 }, (_, i) => (
            <path
              key={i}
              d={`M0 ${150 + i} Q 96 ${216 + i} 207 ${118 + i * 0.6} T 470 ${56 + i * 2}`}
              fill="none"
              stroke={i < 28 ? "#eddfc3" : "#ff602b"}
              strokeWidth=".9"
              opacity={0.4 + i * 0.007}
            />
          ))}
        </svg>
      </section>
      <div className="metrics">
        {(
          [
            ["Candidates", analytics.total_candidates, "candidates"],
            ["Job openings", jobs.length, "jobs"],
            ["Avg. years", analytics.average_experience, "analytics"],
          ] as const
        ).map(([label, n, to]) => (
          <a key={to} href={"#/" + to}>
            <span className="tag">{label}</span>
            <div>
              <Count value={n} />
            </div>
          </a>
        ))}
      </div>
      <div className="split">
        <section className="stack">
          <div className="between">
            <h2>Open roles</h2>
            {!demo && (
              <a className="link hot" href="#/jobs?add=1">
                New job +
              </a>
            )}
          </div>
          {jobs.length ? (
            <div>
              {jobs.slice(0, 5).map((job) => (
                <a
                  className="between rule"
                  key={job.job_id}
                  href={"#/ranking?" + params({ job_id: job.job_id })}
                >
                  <span>
                    {job.title}
                    <br />
                    <small className="muted">
                      {job.required_skills.length} skills · {job.minimum_experience} years minimum
                    </small>
                  </span>
                  <ArrowUpRight size={18} />
                </a>
              ))}
            </div>
          ) : (
            <Empty to="jobs" label="Define requirements">
              No roles yet.
            </Empty>
          )}
        </section>
        <section className="panel stack">
          <div className="between">
            <h2>Most common skills</h2>
            <a className="link" href="#/analytics">
              Analytics →
            </a>
          </div>
          {analytics.top_skills.length ? (
            analytics.top_skills
              .slice(0, 5)
              .map(({ skill, count }) => (
                <Bar key={skill} value={count} max={analytics.total_candidates} label={skill} />
              ))
          ) : (
            <Empty to="upload" label="Import resume">
              No skills recorded.
            </Empty>
          )}
        </section>
      </div>
    </>
  );
}
