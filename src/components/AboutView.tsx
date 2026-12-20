import { Heading, Bar } from "../ui";
export default function AboutView() {
  return (
    <>
      <Heading title="Inside RankedIn">
        An independent team project and first-place winner at the Samsung Innovation Campus final hackathon.
      </Heading>
      <div className="split">
        <section className="panel stack">
          <h2>Ranking weights</h2>
          <Bar value={70} label="Skills" />
          <Bar value={20} label="Experience" />
          <Bar value={10} label="Education" />
          <p>
            We count exact skills, ignoring case. Experience earns points up to the required minimum.
            Education earns full credit at the preferred level or above, and half credit one level below.
          </p>
          <a className="action" href="#/ranking">
            Explore rankings →
          </a>
        </section>
        <section>
          {[
            [
              "Resume parsing",
              "With a configured key, Gemini reads the submitted text. A local pattern matcher handles offline extraction and provider failures. Review the result before saving.",
            ],
            [
              "Search",
              "An inverted index maps skills to candidate IDs. A binary search on sorted experience finds the first person who meets your minimum.",
            ],
            [
              "Stable ranking",
              "Merge sort orders weighted scores from highest to lowest. Tied profiles stay in insertion order. Review complete resumes before making decisions.",
            ],
            [
              "Storage",
              "Private profiles and roles are stored in Supabase PostgreSQL. Rankings are computed on demand. The public demo uses synthetic records.",
            ],
            [
              "The team",
              "Sushil Kumar Mishra · Full-stack architecture and APIs. Achintya Dwivedi · AI, parsing and interface. Gautam Prasad Upadhyay · Algorithms and scoring.",
            ],
          ].map(([title, body]) => (
            <article className="rule stack" key={title}>
              <h3>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </section>
      </div>
    </>
  );
}
