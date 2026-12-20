import type { Kind, Resource } from "../src/career";
export type Entry = [skill: string, provider: string, title: string, url: string, kind: Kind];
const entries: Entry[] = [
  [
    "Docker",
    "TechWorld with Nana",
    "Docker Tutorial for Beginners [FULL COURSE in 3 Hours]",
    "https://www.youtube.com/watch?v=3c-iBn73dDE",
    "YouTube",
  ],
  [
    "React",
    "freeCodeCamp.org",
    "Learn React JS - Full Course for Beginners - Tutorial 2019",
    "https://www.youtube.com/watch?v=DLX62G4lc44",
    "YouTube",
  ],
  [
    "SQL",
    "freeCodeCamp.org",
    "SQL Tutorial - Full Database Course for Beginners",
    "https://www.youtube.com/watch?v=HXV3zeQKqGY",
    "YouTube",
  ],
  [
    "Python",
    "freeCodeCamp.org",
    "Learn Python - Full Course for Beginners [Tutorial]",
    "https://www.youtube.com/watch?v=rfscVS0vtbw",
    "YouTube",
  ],
  [
    "Kubernetes",
    "Linux Foundation",
    "Certified Kubernetes Administrator (CKA)",
    "https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/",
    "Professional exam",
  ],
  [
    "JavaScript",
    "MDN",
    "JavaScript Guide",
    "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide",
    "Documentation",
  ],
  [
    "TypeScript",
    "TypeScript",
    "The TypeScript Handbook",
    "https://www.typescriptlang.org/docs/handbook/intro.html",
    "Documentation",
  ],
  ["React", "React", "Quick Start", "https://react.dev/learn", "Documentation"],
  [
    "CSS",
    "MDN",
    "CSS: Cascading Style Sheets",
    "https://developer.mozilla.org/en-US/docs/Web/CSS",
    "Documentation",
  ],
  ["Git", "Git", "Pro Git", "https://git-scm.com/book/en/v2", "Documentation"],
  ["Java", "Dev.java", "General Tutorials", "https://dev.java/learn/", "Documentation"],
  [
    "Spring Boot",
    "Spring",
    "Building an Application with Spring Boot",
    "https://spring.io/guides/gs/spring-boot/",
    "Tutorial",
  ],
  [
    "PostgreSQL",
    "PostgreSQL",
    "PostgreSQL Tutorial",
    "https://www.postgresql.org/docs/current/tutorial.html",
    "Documentation",
  ],
  ["Docker", "Docker", "Docker Learn", "https://docs.docker.com/learn/", "Documentation"],
  [
    "Kubernetes",
    "Kubernetes",
    "Learn Kubernetes Basics",
    "https://kubernetes.io/docs/tutorials/kubernetes-basics/",
    "Tutorial",
  ],
  [
    "Node.js",
    "Node.js",
    "Introduction to Node.js",
    "https://nodejs.org/learn/getting-started/introduction-to-nodejs",
    "Documentation",
  ],
  ["Express", "Express", "Hello world example", "https://expressjs.com/en/starter/hello-world/", "Tutorial"],
  [
    "MongoDB",
    "MongoDB",
    "Getting Started with MongoDB",
    "https://www.mongodb.com/docs/manual/tutorial/getting-started/",
    "Tutorial",
  ],
  ["Python", "Python", "The Python Tutorial", "https://docs.python.org/3/tutorial/", "Documentation"],
  [
    "Machine Learning",
    "Google",
    "Machine Learning Crash Course",
    "https://developers.google.com/machine-learning/crash-course?hl=en",
    "Course",
  ],
  [
    "Deep Learning",
    "PyTorch",
    "Learn the Basics",
    "https://docs.pytorch.org/tutorials/beginner/basics/intro.html",
    "Tutorial",
  ],
  ["PyTorch", "PyTorch", "PyTorch Tutorials", "https://docs.pytorch.org/tutorials/", "Documentation"],
  [
    "SQL",
    "PostgreSQL",
    "The SQL Language",
    "https://www.postgresql.org/docs/current/tutorial-sql.html",
    "Documentation",
  ],
  [
    "Generative AI",
    "Microsoft",
    "Generative AI for Beginners",
    "https://github.com/microsoft/generative-ai-for-beginners",
    "Course",
  ],
  [
    "RAG",
    "LangChain",
    "Retrieval Augmented Generation (RAG) with Deep Agents",
    "https://docs.langchain.com/oss/python/deepagents/rag",
    "Tutorial",
  ],
  [
    "LangChain",
    "LangChain",
    "LangChain Quickstart",
    "https://docs.langchain.com/oss/python/langchain/quickstart",
    "Tutorial",
  ],
  [
    "Vector databases",
    "Qdrant",
    "Local Quickstart",
    "https://qdrant.tech/documentation/quickstart/",
    "Tutorial",
  ],
  [
    "Linux",
    "Ubuntu",
    "The Linux command line for beginners",
    "https://ubuntu.com/tutorials/command-line-for-beginners",
    "Tutorial",
  ],
  [
    "Prometheus",
    "Prometheus",
    "Getting started",
    "https://prometheus.io/docs/prometheus/latest/getting_started/",
    "Tutorial",
  ],
  [
    "Terraform",
    "HashiCorp",
    "Terraform Tutorials",
    "https://developer.hashicorp.com/terraform/tutorials",
    "Tutorial",
  ],
  [
    "AWS",
    "AWS",
    "Overview of Amazon Web Services",
    "https://docs.aws.amazon.com/whitepapers/latest/aws-overview/introduction.html",
    "Documentation",
  ],
  ["Jenkins", "Jenkins", "Jenkins Tutorials", "https://www.jenkins.io/doc/tutorials/", "Tutorial"],
  [
    "GitHub Actions",
    "GitHub",
    "Quickstart for GitHub Actions",
    "https://docs.github.com/en/actions/get-started/quickstart",
    "Tutorial",
  ],
  [
    "Pandas",
    "pandas",
    "Getting started tutorials",
    "https://pandas.pydata.org/docs/getting_started/intro_tutorials/",
    "Tutorial",
  ],
  [
    "Power BI",
    "Microsoft Learn",
    "Get Started Building With Power BI",
    "https://learn.microsoft.com/en-us/training/modules/get-started-with-power-bi/",
    "Course",
  ],
  [
    "Spark",
    "Apache Spark",
    "Quick Start",
    "https://spark.apache.org/docs/latest/quick-start.html",
    "Tutorial",
  ],
  [
    "Airflow",
    "Apache Airflow",
    "Airflow Tutorials",
    "https://airflow.apache.org/docs/apache-airflow/stable/tutorial/index.html",
    "Tutorial",
  ],
  [
    "Networking",
    "MDN",
    "How does the Internet work?",
    "https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Web_mechanics/How_does_the_Internet_work",
    "Documentation",
  ],
  [
    "Cybersecurity",
    "Microsoft Learn",
    "Introduction to security, compliance, and identity concepts",
    "https://learn.microsoft.com/en-us/training/paths/describe-concepts-of-security-compliance-identity/",
    "Course",
  ],
  [
    "Wireshark",
    "Wireshark",
    "Wireshark User’s Guide",
    "https://www.wireshark.org/docs/wsug_html_chunked/",
    "Documentation",
  ],
  [
    "HTML",
    "MDN",
    "HTML: HyperText Markup Language",
    "https://developer.mozilla.org/en-US/docs/Web/HTML",
    "Documentation",
  ],
  [
    "Data engineering",
    "Microsoft Learn",
    "Get started with data engineering on Azure",
    "https://learn.microsoft.com/en-us/training/paths/get-started-data-engineering/",
    "Course",
  ],
  [
    "Python",
    "Harvard",
    "CS50's Introduction to Programming with Python",
    "https://cs50.harvard.edu/python/",
    "Course",
  ],
  [
    "Python",
    "Harvard",
    "CS50 Certificate for CS50 Python",
    "https://cs50.harvard.edu/python/certificate/",
    "Completion certificate",
  ],
  [
    "AWS",
    "AWS",
    "AWS Certified Cloud Practitioner",
    "https://aws.amazon.com/certification/certified-cloud-practitioner/",
    "Professional exam",
  ],
  ["SQL", "Harvard", "CS50's Introduction to Databases with SQL", "https://cs50.harvard.edu/sql/", "Course"],
  [
    "Cybersecurity",
    "Harvard",
    "CS50's Introduction to Cybersecurity",
    "https://cs50.harvard.edu/cybersecurity/",
    "Course",
  ],
];
export const normalize = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");
export const catalog: Resource[] = entries.map(([skill, provider, title, url, kind]) => {
  const exam = kind === "Professional exam";
  const certificate = kind === "Completion certificate";
  return {
    id:
      normalize(skill).replace(/[^a-z0-9]/g, "-") +
      "-" +
      kind.split(" ")[0].toLowerCase() +
      "-" +
      normalize(provider).replace(/[^a-z0-9]/g, "-"),
    skill,
    provider,
    title,
    url,
    kind,
    duration: skill === "Docker" && kind === "YouTube" ? "3 hours" : undefined,
    checked: "2026-12-21",
    price: exam ? "Paid" : "Free",
    level: ["RAG", "LangChain", "Deep Learning", "Airflow", "Spark", "Kubernetes"].includes(skill)
      ? "Intermediate"
      : "Introductory",
    certificate: exam
      ? "Professional certification exam"
      : certificate || provider === "Harvard"
        ? "Completion certificate available"
        : undefined,
    reason: exam
      ? "Review the exam scope after hands-on practice."
      : certificate
        ? "Check the coursework required to document completion."
        : "Use this " + kind.toLowerCase() + " to practice " + skill + " for the target role.",
  };
});

const aliases = new Map(
  Object.entries({
    js: "javascript",
    ts: "typescript",
    node: "node.js",
    nodejs: "node.js",
    reactjs: "react",
    "react.js": "react",
    postgres: "postgresql",
    k8s: "kubernetes",
    ml: "machine learning",
    genai: "generative ai",
    "express.js": "express",
    "retrieval augmented generation": "rag",
    "apache spark": "spark",
    powerbi: "power bi",
    "vector database": "vector databases",
  }),
);
export function known(label: string) {
  const key = normalize(label);
  return catalog.find((r) => normalize(r.skill) === (aliases.get(key) || key))?.skill;
}
export function resources(
  label: string,
  index: number,
  prefs: import("../src/career").Preferences,
): Resource[] {
  const skill = known(label);
  const matches = catalog.filter((r) => r.skill === skill && (r.price !== "Paid" || prefs.paid));
  const wanted = matches.filter((r) => prefs.formats.includes(r.kind));
  if (!matches.length || (!matches.some((r) => r.kind === "YouTube") && prefs.formats.includes("YouTube"))) {
    const url = new URL("https://www.youtube.com/results");
    url.searchParams.set("search_query", label + " tutorial");
    wanted.push({
      id: "search-" + index,
      skill: label,
      provider: "YouTube",
      title: "Search for " + label + " tutorials",
      url: url.href,
      kind: "YouTube",
      level: "Varies",
      price: "Unknown",
      reason: "Search only. Check the instructor and syllabus before choosing a lecture.",
    });
  }
  return [...wanted, ...matches.filter((r) => !wanted.includes(r))].map((r) => ({ ...r, skill: label }));
}
