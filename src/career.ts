export const kinds = [
  "Course",
  "Tutorial",
  "Documentation",
  "YouTube",
  "Professional exam",
  "Completion certificate",
] as const;
export type Kind = (typeof kinds)[number];
export type Resource = {
  id: string;
  skill: string;
  title: string;
  provider: string;
  kind: Kind;
  url: string;
  price: "Free" | "Paid" | "Unknown";
  level: string;
  checked?: string;
  reason: string;
  duration?: string;
  certificate?: string;
};
export const durations = [2, 4, 6, 8, 12];
export const levels = ["Beginner", "Intermediate", "Advanced"] as const;
export type Preferences = {
  hours: number;
  weeks: number;
  level: (typeof levels)[number];
  formats: Kind[];
  paid: boolean;
};
export const defaults: Preferences = {
  hours: 5,
  weeks: 4,
  level: "Beginner",
  formats: ["Tutorial", "Course", "Documentation", "YouTube"],
  paid: false,
};
