import { lazy, Suspense, useState, useEffect } from "react";
import { ArrowUpRight, ArrowDown, Menu, X } from "lucide-react";
import Story from "./Story";
import Brand from "../Brand";
import "./landing.css";
const Scene = lazy(() => import("../scene/Scene"));
const links = [
  ["overview", "Overview"],
  ["workflow", "How it works"],
  ["engine", "Ranking engine"],
  ["about", "About"],
];
export default function Landing() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("overview");
  useEffect(() => {
    const track = () => {
      const visible = links.filter(
        ([id]) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < innerHeight * 0.45,
      );
      setCurrent(visible.at(-1)?.[0] || "overview");
    };
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape" && document.getElementById("chapters")?.classList.contains("open")) {
        setOpen(false);
        document.getElementById("menu")?.focus();
      }
    };
    addEventListener("scroll", track, { passive: true });
    addEventListener("keydown", close);
    return () => {
      removeEventListener("scroll", track);
      removeEventListener("keydown", close);
    };
  }, []);
  return (
    <div
      className="landing"
      onClick={(e) => {
        const link = (e.target as HTMLElement).closest<HTMLAnchorElement>("a");
        if (!link || e.metaKey || e.ctrlKey || link.hash.startsWith("#/")) return;
        const target = document.getElementById(link.hash.slice(1));
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
        });
        target.tabIndex = -1;
        target.focus({ preventScroll: true });
      }}
    >
      <header className="mast">
        <Brand />
        <nav id="chapters" aria-label="Page sections" className={open ? "open" : ""}>
          {links.map(([id, name]) => (
            <a
              key={id}
              href={"#" + id}
              aria-current={current === id ? "location" : undefined}
              onClick={() => setOpen(false)}
            >
              {name}
            </a>
          ))}
          <a href="/sign-up">Create Account</a>
        </nav>
        <a className="action" href="/sign-in">
          Sign In <ArrowUpRight size={17} />
        </a>
        <button
          id="menu"
          aria-label="Menu"
          aria-expanded={open}
          aria-controls="chapters"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </header>
      <main id="content" tabIndex={-1}>
        <section className="hero" id="overview">
          <div className="intro">
            <div className="eyebrow tag">
              <span />
              Intelligence in motion
            </div>
            <h1>
              <span>
                <span>Find the signal.</span>
              </span>
              <span>
                <span>
                  Rank the <em>talent.</em>
                </span>
              </span>
            </h1>
            <p>Explore transparent rankings in a read-only demo. Sign in to edit your own private workspace.</p>
            <div className="ctas">
              <a
                className="action primary"
                href="/demo#/home"
                onPointerMove={(e) => {
                  if (e.pointerType === "mouse" && !matchMedia("(prefers-reduced-motion:reduce)").matches) {
                    const r = e.currentTarget.getBoundingClientRect();
                    e.currentTarget.style.transform =
                      "translate(" +
                      (e.clientX - r.left - r.width / 2) * 0.055 +
                      "px," +
                      (e.clientY - r.top - r.height / 2) * 0.14 +
                      "px)";
                  }
                }}
                onPointerLeave={(e) => (e.currentTarget.style.transform = "")}
              >
                Explore Demo <ArrowUpRight size={20} />
              </a>
              <a className="link" href="#engine">
                Explore the engine <ArrowDown size={17} />
              </a>
            </div>
          </div>
          <a className="discover tag" href="#workflow">
            <span>
              <ArrowDown size={15} />
            </span>
            Scroll to explore
          </a>
          <Suspense fallback={<div className="sculpture" />}>
            <Scene />
          </Suspense>
        </section>
        <Story />
      </main>
    </div>
  );
}
