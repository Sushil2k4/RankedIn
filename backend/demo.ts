import type { Candidate, Job } from "../src/types";
import type { Workspace, Collection } from "./store";
import { ApiError } from "./records.js";

export const candidates: Candidate[] = [
  {
    candidate_id: "D01",
    name: "Nova Finch",
    experience: 5,
    education: "Master",
    skills: ["Python", "SQL", "React", "Git"],
    certifications: ["Cloud Fundamentals"],
  },
  {
    candidate_id: "D02",
    name: "Indigo Vale",
    experience: 3,
    education: "Bachelor",
    skills: ["TypeScript", "React", "CSS", "Git"],
    certifications: [],
  },
  {
    candidate_id: "D03",
    name: "River Quill",
    experience: 6,
    education: "PhD",
    skills: ["SQL", "Python", "Docker", "AWS"],
    certifications: ["Data Engineering"],
  },
  {
    candidate_id: "D04",
    name: "Sky Reed",
    experience: 2,
    education: "Bachelor",
    skills: ["SQL", "Python", "Git"],
    certifications: [],
  },
  {
    candidate_id: "D05",
    name: "Cedar Bloom",
    experience: 4,
    education: "Master",
    skills: ["React", "CSS", "TypeScript", "Python"],
    certifications: ["UX Design"],
  },
];
export const jobs: Job[] = [
  {
    job_id: "DEV",
    title: "Software engineer",
    required_skills: ["Python", "React"],
    minimum_experience: 4,
    preferred_education: "Master",
  },
  {
    job_id: "WEB",
    title: "Frontend engineer",
    required_skills: ["React", "CSS", "TypeScript"],
    minimum_experience: 3,
    preferred_education: "Bachelor",
  },
  {
    job_id: "DATA",
    title: "Data engineer",
    required_skills: ["SQL", "Python", "Docker"],
    minimum_experience: 5,
    preferred_education: "Bachelor",
  },
];
async function denied(): Promise<never> {
  throw new ApiError(405, "Read-only demo.");
}
function sample<T>(data: T[], key: keyof T): Collection<T> {
  return { list: async (id) => data.filter((item) => !id || item[key] === id), save: denied, remove: denied };
}
export const demo: Workspace = {
  candidates: sample(candidates, "candidate_id"),
  jobs: sample(jobs, "job_id"),
  reserveAI: denied,
};
