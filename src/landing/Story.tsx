import Showcase from "./Showcase";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import "./story.css";

const steps = [
  [
    "Collect resumes",
    "Drop a plain-text resume or paste the text. Review the extracted profile before you save it.",
    "upload",
  ],
  [
    "Define the role",
    "List required skills, minimum experience and preferred education. Use the same criteria for every applicant.",
    "jobs",
  ],
  [
    "Match skills",
    "RankedIn compares skill names without regard to case and lists what’s present and what’s missing.",
    "search",
  ],
  [
    "Weight the evidence",
    "Skill coverage carries the most weight. Experience and education make up the remaining 30 points.",
    "ranking",
  ],
  [
    "Review the ranking",
    "Open a score to see its parts. Compare two applicants side by side for the same role.",
    "ranking",
  ],
  [
    "Plan the next step",
    "Open Career Intelligence to turn skill gaps into a weekly learning plan with courses and practical projects.",
    "skill-gap",
  ],
];
const weights = [
  [
    "Skills",
    70,
    "The share of required skills present in a profile. Matching three of four earns 52.5 points.",
  ],
  [
    "Experience",
    20,
    "Years of experience divided by the minimum, capped at 20 points. Two years against four earns 10.",
  ],
  [
    "Education",
    10,
    "Meeting or exceeding the preferred level earns 10 points. One level below earns five. A wider gap earns zero.",
  ],
];
function Lines({ step }: { step: number }) {
  return (
    <svg viewBox="0 0 480 350" aria-hidden="true">
      {Array.from({ length: 48 }, (_, i) => {
        const y = 35 + i * 6;
        const end = [
          175 + 130 * Math.sin(3 * i),
          y,
          65 + (i % 3) * 108,
          265 - (i % 10) * 20,
          64 + Math.floor(i / 16) * 100,
          60 + (i % 2) * 210,
        ][step];
        return (
          <path
            key={i}
            d={"M 4 " + y + " C 172 " + y + " 234 " + end + " 470 " + end}
            fill="none"
            stroke={i % 3 === 0 ? "#ff5c25" : "#827e75"}
            strokeWidth={i % 3 === 0 ? 1.65 : 0.7}
            pathLength="1"
          />
        );
      })}
    </svg>
  );
}
export default function Story() {
  const [step, setStep] = useState(0),
    [factor, setFactor] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let io: IntersectionObserver;
    const observe = () => {
      io?.disconnect();
      const margin = Math.floor(innerHeight * 0.49);
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries)
            if (e.isIntersecting) setStep(Number((e.target as HTMLElement).dataset.step));
        },
        { rootMargin: "-" + margin + "px 0px" },
      );
      Array.from(list.current!.children).forEach((child) => io.observe(child));
    };
    observe();
    window.addEventListener("resize", observe);
    return () => {
      io.disconnect();
      window.removeEventListener("resize", observe);
    };
  }, []);
  return (
    <>
      <section className="story" id="workflow">
        <div className="problem">
          <span className="tag">01 / The screening problem</span>
          <h2>
            Every resume tells a different story. <em>How do you compare them?</em>
          </h2>
          <p>
            One applicant lists Python under skills. Another mentions it in a project. Reading each resume
            from scratch makes it easy to miss a match.
          </p>
        </div>
        <div className="sequence">
          <div className="plot">
            <span className="tag">How it works &nbsp; / &nbsp; 0{step + 1} — 06</span>
            <Lines key={step} step={step} />
          </div>
          <div ref={list}>
            {steps.map(([title, body, path], i) => (
              <article key={title} data-step={i} className={step === i ? "in-view" : ""}>
                <span className="tag">0{i + 1}</span>
                <h3>{title}</h3>
                <p>{body}</p>
                <a className="link" href={"#/" + path}>
                  Open in workspace <ArrowUpRight size={16} />
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section id="engine" className="method">
        <div>
          <span className="tag hot">02 / Ranking engine</span>
          <h2>
            Inside the <em>score.</em>
          </h2>
          <p>
            Skill search builds an inverted index that maps each skill to the people who list it. For ranking,
            every profile gets a score out of 100.
          </p>
          <p>
            Stable merge sort combines smaller sorted lists into one ranking. Equal scores keep their original
            order.
          </p>
        </div>
        <div>
          <div className="meter" aria-hidden="true">
            {Array.from({ length: 50 }, (_, i) => (
              <i key={i} className={factor === (i < 35 ? 0 : i < 45 ? 1 : 2) ? "lit" : ""} />
            ))}
          </div>
          {weights.map(([name, value], i) => (
            <button key={name} aria-pressed={factor === i} onClick={() => setFactor(i)}>
              {name}
              <span>{value}%</span>
            </button>
          ))}
          <p aria-live="polite">{weights[factor][2]}</p>
        </div>
      </section>
      <Showcase />
      <section className="award" id="about">
        <div className="tag">03 / Recognition</div>
        <div className="prize">
          1<sup>st</sup>
        </div>
        <div>
          <h2>Samsung Innovation Campus</h2>
          <p>First place at the final hackathon. RankedIn is an independent team project.</p>
          <a className="link" href="#/about">
            Meet the team <ArrowUpRight size={17} />
          </a>
        </div>
      </section>
      <footer className="close">
        <h2>
          Find your <em>shortlist.</em>
        </h2>
        <p style={{maxWidth:"62ch",marginBottom:28}}>Create an account to edit sample profiles, import resumes and create roles. Return to your saved data to rank and compare candidates, generate AI roadmaps and track weekly progress.</p>
        <a className="action primary" href="#/home">
          Launch Workspace <ArrowUpRight size={22} />
        </a>
        <a className="link" href="#overview">
          Back to top ↑
        </a>
      </footer>
    </>
  );
}
