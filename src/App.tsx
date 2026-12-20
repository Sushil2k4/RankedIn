import { lazy, useEffect, useState, Suspense } from "react";
import {
  LayoutGrid,
  FileUp,
  Users,
  BriefcaseBusiness,
  ChartNoAxesColumn,
  Search,
  ChartPie,
  BookOpen,
  Compass,
  Info,
  Menu,
  X,
  ArrowUpRight,
} from "lucide-react";
import { demo, useRemote } from "./api";
import { Notice } from "./ui";
import Brand from "./Brand";
import type { Candidate, Job, Setup, TalentAnalytics } from "./types";
import "./workspace.css";

const SetupView = lazy(() => import("./components/WorkspaceSetup"));
const Home = lazy(() => import("./components/HomeView"));
const Upload = lazy(() => import("./components/UploadView"));
const Candidates = lazy(() => import("./components/CandidatesView"));
const Jobs = lazy(() => import("./components/JobsView"));
const Ranking = lazy(() => import("./components/RankingView"));
const SearchView = lazy(() => import("./components/SearchView"));
const Analytics = lazy(() => import("./components/AnalyticsView"));
const Gap = lazy(() => import("./components/SkillGapView"));
const Recommend = lazy(() => import("./components/RecommendationsView"));
const About = lazy(() => import("./components/AboutView"));

const sections = [
  ["home", "Overview", LayoutGrid],
  ["upload", "Resume import", FileUp],
  ["candidates", "Candidates", Users],
  ["jobs", "Job openings", BriefcaseBusiness],
  ["ranking", "Rankings", ChartNoAxesColumn],
  ["search", "Skill search", Search],
  ["analytics", "Analytics", ChartPie],
  ["skill-gap", "Career Intelligence", BookOpen],
  ["recommend", "Job matches", Compass],
  ["about", "About the engine", Info],
] as const;
export default function App({ account }: { account?: React.ReactNode }) {
  const [open, toggle] = useState(false);
  const path = location.hash.slice(2).split("?")[0];
  const [route, title] = sections.find(([key]) => key === path && (!demo || key !== "upload")) || sections[0];
  const [version, set] = useState(0);
  const refresh = () => set((v) => v + 1);
  const setup = useRemote<Setup>(demo ? "" : "setup", version);
  const people = useRemote<Candidate[]>("candidates", version);
  const roles = useRemote<Job[]>("jobs", version);
  const stats = useRemote<TalentAnalytics>(["home", "analytics"].includes(route) ? "analytics" : "", version);
  useEffect(() => {
    document.title = title + " · RankedIn";
    toggle(false);
  }, [route]);
  useEffect(() => {
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        toggle(false);
        document.getElementById("drawer")?.focus();
      }
    };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [open]);
  const candidates = people.data || [],
    jobs = roles.data || [];
  const waiting =
    [people, roles, stats].find((v) => v.error) || [people, roles, stats].find((v) => v.loading);
  return (
    <div className="workspace">
      <aside>
        <div className="between">
          <Brand />
          {account}
          <button
            id="drawer"
            aria-expanded={open}
            aria-controls="tools"
            aria-label="Workspace menu"
            onClick={() => toggle(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
        <nav id="tools" aria-label="Workspace" className={open ? "show" : ""}>
          {sections
            .filter(([key]) => !demo || key !== "upload")
            .map(([key, name, Icon], index) => (
              <div key={key}>
                {[0, 4, 7].includes(index) && (
                  <div className="tag">
                    {index === 0 ? "Workspace" : index === 4 ? "Evaluation" : "Development"}
                  </div>
                )}
                <a
                  href={"#/" + key}
                  aria-current={route === key ? "page" : undefined}
                  onClick={() => toggle(false)}
                >
                  <Icon size={18} />
                  {name}
                </a>
              </div>
            ))}
        </nav>
      </aside>
      <div className="desk">
        {demo && (
          <div className="demo-strip">
            <strong>Read-only demo · Synthetic data</strong>
            <a className="link" href="/#/home">
              Launch Workspace ↗
            </a>
          </div>
        )}
        <div className="desk-top">
          <span className="tag">
            Workspace <b>/</b> {title}
          </span>
          <a className="link" href="/">
            Website <ArrowUpRight size={15} />
          </a>
        </div>
        <main id="content" key={location.hash} tabIndex={-1} className="page">
          <Suspense fallback={<Notice loading />}>
            {setup.loading && version === 0 ? (
              <Notice loading />
            ) : setup.data?.firstRun ? (
              <SetupView status={setup.data} refresh={refresh} />
            ) : waiting && version === 0 && route !== "about" ? (
              <Notice {...waiting} />
            ) : (
              <>
                {waiting && route !== "about" && <Notice {...waiting} />}
                {route === "home" && (
                  <>
                    <Home analytics={stats.data || null} jobs={jobs} />
                    <Notice {...setup} />
                    {setup.data && <SetupView status={setup.data} refresh={refresh} />}
                  </>
                )}
                {route === "upload" && <Upload onCandidateAdded={refresh} />}
                {route === "candidates" && (
                  <Candidates candidates={candidates} onAddCandidate={demo ? undefined : refresh} />
                )}
                {route === "jobs" && <Jobs jobs={jobs} onAddJob={refresh} />}
                {route === "ranking" && <Ranking jobs={jobs} />}
                {route === "search" && <SearchView />}
                {route === "analytics" && <Analytics analytics={stats.data || null} />}
                {route === "skill-gap" && <Gap candidates={candidates} jobs={jobs} />}
                {route === "recommend" && <Recommend candidates={candidates} />}
                {route === "about" && <About />}
              </>
            )}
          </Suspense>
        </main>
      </div>
    </div>
  );
}
