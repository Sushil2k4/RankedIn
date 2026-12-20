import type { Job } from "../src/types";
function role(
  job_id: string,
  title: string,
  minimum_experience: number,
  preferred_education: string,
  skills: string,
): Job {
  return { job_id, title, minimum_experience, preferred_education, required_skills: skills.split(",") };
}
export const jobs = [
  role("WEB", "Frontend Engineer", 3, "Bachelor", "JavaScript,TypeScript,React,CSS,Git"),
  role("API", "Backend Engineer", 4, "Bachelor", "Java,Spring Boot,PostgreSQL,Docker,Kubernetes"),
  role("DEV", "Full Stack Developer", 3, "Bachelor", "React,Node.js,Express,MongoDB,JavaScript"),
  role("ML", "Machine Learning Engineer", 4, "Master", "Python,Machine Learning,Deep Learning,PyTorch,SQL"),
  role("GEN", "Generative AI Engineer", 3, "Master", "Python,Generative AI,RAG,LangChain,Vector databases"),
  role("SRE", "Site Reliability Engineer", 5, "Bachelor", "Linux,Python,Kubernetes,Prometheus,Terraform"),
  role("OPS", "DevOps Engineer", 3, "Bachelor", "Docker,AWS,Terraform,Jenkins,GitHub Actions"),
  role("BI", "Data Analyst", 1, "Diploma", "SQL,Python,Pandas,Power BI"),
  role("DATA", "Data Engineer", 4, "Bachelor", "SQL,Python,Spark,Airflow,AWS"),
  role("SEC", "Cybersecurity Analyst", 2, "Bachelor", "Linux,Networking,Cybersecurity,Wireshark,Python"),
];
