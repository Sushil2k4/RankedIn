import type { Candidate, Job } from "../src/types";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
function invalid(field: string): never {
  throw new ApiError(400, "Check " + field + " and try again.");
}
export function identifier(value: unknown) {
  if (typeof value !== "string" || !/^[a-zA-Z0-9_-]{1,64}$/.test(value))
    invalid("the ID (1–64 letters, digits, hyphens or underscores)");
  return value;
}
function label(value: unknown, field: string, fallback?: string) {
  if (fallback && (value == null || value === "")) return fallback;
  if (
    typeof value !== "string" ||
    !value.trim() ||
    value.includes("\0") ||
    value.trim().length > (fallback ? 300 : 160)
  )
    invalid(field);
  return value.trim();
}
function labels(value: unknown, field: string) {
  if (!Array.isArray(value) || value.length > 100) invalid(field);
  return value.map((item) => label(item, field));
}
function years(value: unknown) {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > 100)
    invalid("years of experience (0–100)");
  return value;
}
function optional(value: unknown, limit: number) {
  if (typeof value !== "string" || value.includes("\0") || value.length > limit) invalid("contact or project details");
  return value.trim();
}
export function candidate(body: Partial<Candidate> = {}): Candidate {
  return {
    candidate_id: identifier(body.candidate_id),
    ...(body.project != null && { project: optional(body.project, 600) }),
    ...(body.email != null && { email: optional(body.email, 254) }),
    name: label(body.name, "the name"),
    experience: years(body.experience),
    education: label(body.education, "education", "Unknown"),
    skills: labels(body.skills, "skills"),
    certifications: labels(body.certifications, "certifications"),
  };
}
export function job(body: Partial<Job> = {}): Job {
  const required_skills = labels(body.required_skills, "required skills");
  if (!required_skills.length) invalid("required skills");
  return {
    job_id: identifier(body.job_id),
    title: label(body.title, "the title"),
    minimum_experience: years(body.minimum_experience),
    preferred_education: label(body.preferred_education, "preferred education", "Any"),
    required_skills,
  };
}
