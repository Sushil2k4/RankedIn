import type {Candidate as CandidateData, Job as JobData} from "./types";
// HR Math Alignment Logic
function getEducLevelInt(edu: string): number {
  const t = edu.toLowerCase();
  if (t.includes("phd") || t.includes("ph.d.") || t.includes("doctor")) return 4;
  if (
    t.includes("master") ||
    t.includes("m.s.") ||
    t.includes("m.b.a.") ||
    t.includes("m.tech") ||
    t.includes("msc")
  )
    return 3;
  if (
    t.includes("bachelor") ||
    t.includes("b.s.") ||
    t.includes("b.tech") ||
    t.includes("b.a.") ||
    t.includes("undergrad")
  )
    return 2;
  if (t.includes("high school") || t.includes("diploma") || t.includes("associate")) return 1;
  return 0;
}

export function evaluateCandidateMatch(cand: CandidateData, job: JobData) {
  // 1. Skills alignment (70%)
  const reqSkills = job.required_skills.map((s) => s.toLowerCase().trim());
  const candSkills = cand.skills.map((s) => s.toLowerCase().trim());

  const matched = reqSkills.filter((s) => candSkills.includes(s));
  const missing = reqSkills.filter((s) => !candSkills.includes(s));

  // Capitalize properly using job specifications
  const matchedSkillsLabel = job.required_skills.filter((s) => matched.includes(s.toLowerCase().trim()));
  const missingSkillsLabel = job.required_skills.filter((s) => missing.includes(s.toLowerCase().trim()));

  const skillsPct = reqSkills.length > 0 ? matched.length / reqSkills.length : 1.0;
  const skillsScore = skillsPct * 70.0;

  // 2. Experience alignment (20%)
  let expScore = 20.0;
  let shortfall = 0.0;
  if (job.minimum_experience > 0) {
    const ratio = Math.min(1.0, cand.experience / job.minimum_experience);
    expScore = ratio * 20.0;
    shortfall = Math.max(0, job.minimum_experience - cand.experience);
  }

  // 3. Education alignment (10%)
  const candLvl = getEducLevelInt(cand.education);
  const jobLvl = getEducLevelInt(job.preferred_education);

  let eduScore = 0.0;
  let eduAligned = false;
  if (candLvl >= jobLvl) {
    eduScore = 10.0;
    eduAligned = true;
  } else if (candLvl === jobLvl - 1) {
    eduScore = 5.0;
    eduAligned = false;
  }

  const totalScore = parseFloat((skillsScore + expScore + eduScore).toFixed(1));

  return {
    score: totalScore,
    matched_skills: matchedSkillsLabel,
    missing_skills: missingSkillsLabel,
    skills_alignment_pct: parseFloat((skillsPct * 100).toFixed(1)),
    experience_shortfall_yrs: parseFloat(shortfall.toFixed(1)),
    education_aligned: eduAligned,
    breakdown: {
      skills_contrib: parseFloat(skillsScore.toFixed(1)),
      experience_contrib: parseFloat(expScore.toFixed(1)),
      education_contrib: parseFloat(eduScore.toFixed(1)),
    },
  };
}


export function projectMatch(candidate:CandidateData, job:JobData,selected:string[]){
 const gap=evaluateCandidateMatch(candidate,job);
 const assumed=gap.missing_skills.filter(skill=>selected.includes(skill));
 return evaluateCandidateMatch({...candidate,skills:[...candidate.skills,...assumed]},job);
}
