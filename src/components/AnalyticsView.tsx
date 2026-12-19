import type { TalentAnalytics } from "../types";
import { Heading, Missing, Bar, Empty } from "../ui";
export default function AnalyticsView({ analytics: a }: { analytics: TalentAnalytics | null }) {
  if (!a) return null;
  const groups = [
    ["Top skills", a.top_skills.map(({ skill, count }) => [skill, count])],
    ["Experience", Object.entries(a.experience_distribution)],
    ["Education", Object.entries(a.education_distribution)],
    ["Certifications", Object.entries(a.certification_distribution)],
    ["Profile readiness", Object.entries(a.hiring_readiness_metrics)],
  ] as const;
  return (
    <>
      <Heading title="Pool analytics">
        {a.total_candidates} candidates · {a.average_experience} years of experience on average
      </Heading>
      {a.total_candidates ? (
        <div className="split">
          {groups.map(([label, data]) => (
            <section className="panel stack" key={label}>
              <h2>{label}</h2>
              {label === "Profile readiness" && (
                <p>
                  A rough indicator based on skill count and years of experience. Use rankings to evaluate a
                  specific role.
                </p>
              )}
              {data.length ? (
                data.map(([key, value]) => (
                  <Bar key={key} value={Number(value)} label={String(key)} max={a.total_candidates} />
                ))
              ) : (
                <Empty>No data recorded.</Empty>
              )}
            </section>
          ))}
        </div>
      ) : (
        <Missing people />
      )}
    </>
  );
}
