import {
  ClerkProvider,
  ClerkFailed,
  ClerkLoading,
  ClerkLoaded,
  SignIn,
  SignUp,
  UserButton,
  useAuth,
} from "@clerk/react";
import { lazy, useEffect, useRef, type ReactNode } from "react";
import Brand from "./Brand";
import { Session } from "./api";
import "./auth.css";

const App = lazy(() => import("./App"));
const home = "/#/home";
const path = location.pathname;
function Entrance({ children }: { children: ReactNode }) {
  return (
    <main className="entrance" id="content" tabIndex={-1}>
      <section>
        <Brand />
        <div className="gate-art" aria-hidden="true" />
        <h1>
          Your talent
          <br />
          <em>workspace.</em>
        </h1>
        <p style={{maxWidth:"36ch", marginBottom:20}}>Start with editable samples or import your own resumes. Save AI learning plans and track progress privately.</p>
        <a href="/demo#/home" className="link">
          Explore Demo ↗
        </a>
      </section>
      <div className="gate-form">{children}</div>
    </main>
  );
}

function Gate() {
  const { isSignedIn, userId, sessionId, getToken } = useAuth();
  const hadSession = useRef(false);
  const signup = path.startsWith("/sign-up");
  const authPage = signup || path.startsWith("/sign-in");
  useEffect(() => {
    // Clerk clears client state before its sign-out request and redirect finish.
    // Navigating away in that interval can cancel session revocation.
    if (isSignedIn) hadSession.current = true;
    if (!isSignedIn && !authPage && !hadSession.current) {
      sessionStorage.setItem("workspaceRoute", location.hash);
      location.replace("/sign-in");
    }
    if (isSignedIn && authPage) {
      const route = sessionStorage.getItem("workspaceRoute");
      sessionStorage.removeItem("workspaceRoute");
      location.replace(route?.startsWith("#/") ? "/" + route : home);
    }
    if (isSignedIn && !authPage) sessionStorage.removeItem("workspaceRoute");
  }, [isSignedIn, authPage]);
  if (!isSignedIn && authPage) {
    const route = sessionStorage.getItem("workspaceRoute");
    const destination = route?.startsWith("#/") ? "/" + route : home;
    return (
      <Entrance>
        {signup ? (
          <SignUp routing="path" path="/sign-up" signInUrl="/sign-in" forceRedirectUrl={destination} />
        ) : (
          <SignIn routing="path" path="/sign-in" signUpUrl="/sign-up" forceRedirectUrl={destination} />
        )}
      </Entrance>
    );
  }
  if (!isSignedIn && hadSession.current)
    return (
      <Entrance>
        <div role="status">
          <p>Your session has ended.</p>
          <a className="action" href="/sign-in">
            Sign in again
          </a>
        </div>
      </Entrance>
    );
  if (!isSignedIn || authPage)
    return (
      <Entrance>
        <p role="status">Opening your workspace…</p>
      </Entrance>
    );
  return (
    <Session.Provider value={getToken}>
      <App key={userId + ":" + sessionId} account={<UserButton />} />
    </Session.Provider>
  );
}
function Unavailable({ message }: { message: string }) {
  return (
    <Entrance>
      <div role="alert">
        <p>{message}</p>
        <button className="action" onClick={() => location.reload()}>
          Try again
        </button>
      </div>
    </Entrance>
  );
}
export default function Auth() {
  const key = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
  if (!key)
    return (
      <Unavailable message="Sign-in is unavailable. Configure the Clerk publishable key to open a private workspace." />
    );
  return (
    <ClerkProvider
      publishableKey={key}
      afterSignOutUrl="/"
      signInUrl="/sign-in"
      signUpUrl="/sign-up"
      appearance={{
        variables: {
          colorPrimary: "#ff6936",
          colorPrimaryForeground: "#100e0d",
          colorBackground: "#171718",
          colorForeground: "#f6f4ee",
          colorMutedForeground: "#bdbbb8",
          colorInput: "#242426",
          colorInputForeground: "#f6f4ee",
          colorDanger: "#ff927b",
          borderRadius: "0.65rem",
          fontFamily: "Inter Variable, sans-serif",
        },
        elements: { card: "gate-card", userButtonAvatarBox: "gate-avatar" },
      }}
    >
      <ClerkLoading>
        <Entrance>
          <p role="status">Checking your session…</p>
        </Entrance>
      </ClerkLoading>
      <ClerkFailed>
        <Unavailable message="Couldn’t connect to Clerk. Check your connection." />
      </ClerkFailed>
      <ClerkLoaded>
        <Gate />
      </ClerkLoaded>
    </ClerkProvider>
  );
}
