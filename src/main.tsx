import { StrictMode, Component, lazy, Suspense, useEffect, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import "./base.css";
import Landing from "./landing/Landing";

const Auth = lazy(() => import("./Auth"));
const demo = location.pathname === "/demo";
const App = lazy(() => import("./App"));
class Boundary extends Component<{ children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <main role="alert" style={{ padding: "10vw" }}>
        <h1>This page couldn’t load.</h1>
        <button className="action" onClick={() => location.reload()}>
          Reload page
        </button>
      </main>
    ) : (
      this.props.children
    );
  }
}
function Root() {
  const [hash, setHash] = useState(location.hash);
  const workspace = demo || /^\/sign-(in|up)/.test(location.pathname) || (hash.startsWith("#/") && hash.length > 2);
  useEffect(() => {
    const change = () => setHash(location.hash);
    addEventListener("hashchange", change);
    return () => removeEventListener("hashchange", change);
  }, []);
  useEffect(() => {
    if (workspace || !hash || hash === "#/") {
      window.scrollTo(0, 0);
      if (hash) document.getElementById("content")?.focus({ preventScroll: true });
    } else
      document
        .getElementById(hash.slice(1))
        ?.scrollIntoView({
          behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "instant" : "smooth",
        });
    if (!workspace) document.title = "RankedIn — Intelligence in Motion";
  }, [hash, workspace]);
  return (
    <Boundary>
      <a
        className="skip"
        href="#content"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("content")?.focus();
        }}
      >
        Skip to content
      </a>
      {workspace ? (
        <Suspense
          fallback={
            <p role="status" style={{ padding: "10vw" }}>
              Opening workspace…
            </p>
          }
        >
          {demo ? <App /> : <Auth />}
        </Suspense>
      ) : (
        <Landing />
      )}
    </Boundary>
  );
}
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);
