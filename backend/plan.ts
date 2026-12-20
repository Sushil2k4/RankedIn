import {
  defaults,
  durations,
  levels,
  kinds,
  type Preferences,
  type Outline,
  type Snapshot,
} from "../src/career.js";
import { known, resources } from "./catalog.js";
import { ApiError } from "./records.js";
import type { MatchDetails } from "../src/types";
export function preferences(value: Partial<Preferences> = {}): Preferences {
  const p = { ...defaults, ...value };
  if (
    !Number.isInteger(p.hours) ||
    p.hours < 1 ||
    p.hours > 40 ||
    !durations.includes(p.weeks) ||
    !levels.includes(p.level) ||
    typeof p.paid !== "boolean" ||
    !Array.isArray(p.formats) ||
    p.formats.length > kinds.length ||
    !p.formats.every((k) => kinds.includes(k))
  )
    throw new ApiError(400, "Choose a supported duration, level and 1–40 hours per week.");
  return { hours: p.hours, weeks: p.weeks, level: p.level, formats: [...new Set(p.formats)], paid: p.paid };
}
export function focus(match: MatchDetails, p: Preferences) {
  const n = Math.min(6, p.weeks, Math.max(1, Math.floor((p.hours * p.weeks) / 4)));
  const used = new Set<string>();
  return match.missing_skills
    .flatMap((skill, gap) => {
      const label = known(skill) || skill.trim().toLowerCase();
      if (used.has(label)) return [];
      used.add(label);
      return [{ gap, skill, choices: resources(skill, gap, p) }];
    })
    .slice(0, n);
}
export function guide(match: MatchDetails, p: Preferences): Outline {
  const topics = focus(match, p);
  if (!topics.length) throw new ApiError(400, "All required skills already match.");
  const practice = topics.map((t) => t.skill).join(", ");
  const priorities = topics.map(({ gap, skill, choices }, i) => ({
    gap,
    resource: choices[0].id,
    reason: i
      ? "Apply this requirement after " + topics[i - 1].skill + "."
      : "Start with a small example you can test in isolation.",
    prerequisite: i
      ? "A working " + topics[i - 1].skill + " example"
      : "A local practice environment and a small sample dataset",
    objective: "Build a working " + skill + " example and explain one design choice.",
  }));
  const timeline = Array.from({ length: p.weeks }, (_, i) => {
    const { gap, skill } = topics[Math.floor((i * topics.length) / p.weeks)];
    const final = i === p.weeks - 1;
    return {
      gap,
      hours: p.hours,
      milestone: final
        ? "Deliver a small project using " + skill + "."
        : (i % 2 ? "Change one input and debug a failing case in " : "Reproduce a guided example in ") +
          skill +
          ".",
      checkpoint: final
        ? "Demonstrate the result from a clean start and explain its limits."
        : "Show before and after output, including one edge case.",
    };
  });
  return {
    summary: "Use selected sections of the resources to practice " + practice + ".",
    strengths: match.matched_skills.length
      ? "Start with your matched skills and extend a familiar example."
      : "Begin with a guided walkthrough before independent work.",
    priorities,
    timeline,
    project:
      "Build a small issue tracker prototype or analysis using " +
      practice +
      ". Include a sample ticket, expected output and a short walkthrough.",
    outcome: "A reproducible example and a record of what still needs practice.",
  };
}
export function materialize(snapshot: Snapshot) {
  const selected = snapshot.outline.priorities.flatMap(({ gap, resource }) => {
    const options = resources(snapshot.match.missing_skills[gap], gap, snapshot.prefs);
    return options.sort((a, b) => Number(b.id === resource) - Number(a.id === resource));
  });
  return { ...snapshot, resources: selected };
}
