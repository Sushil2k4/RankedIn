import { useState } from "react";
import { ArrowUpRight, Plus, Layers } from "lucide-react";
import { useRequest } from "../api";
import { Notice } from "../ui";
import type { Setup, SetupAction } from "../types";
import "./setup.css";

export default function WorkspaceSetup({ status, refresh }: { status: Setup; refresh: () => void }) {
  const request = useRequest();
  const [busy, setBusy] = useState<SetupAction>(),
    [error, setError] = useState("");
  async function choose(action: SetupAction) {
    if (busy) return;
    if (
      action === "remove" &&
      !window.confirm(
        "Remove unchanged sample candidates and jobs? Your edits, imports, personal records and saved roadmaps will stay.",
      )
    )
      return;
    setBusy(action);
    setError("");
    try {
      await request<Setup>("setup", { action, revision: status.revision, confirm: action === "remove" });
      refresh();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(undefined);
    }
  }
  const feedback = (
    <>
      <Notice error={error} />
      {busy && (
        <p role="status">
          {busy === "load"
            ? "Preparing your private copies…"
            : busy === "remove"
              ? "Removing unchanged samples…"
              : "Opening your workspace…"}
        </p>
      )}
    </>
  );
  if (!status.firstRun)
    return (
      <section className="panel stack">
        <div className="between">
          <h2>Workspace settings</h2>
          <span className="tag hot">Private</span>
        </div>
        <p>
          {status.loaded
            ? status.candidates +
              " sample profiles · " +
              status.jobs +
              " sample jobs. Removal keeps edited records, imports and saved roadmaps."
            : "Load up to 20 fictional profiles and 10 roles. Existing IDs are skipped. Edit a sample to keep it permanently."}
        </p>
        <div className="actions">
          <button
            className="action"
            disabled={!!busy}
            onClick={() => choose(status.loaded ? "remove" : "load")}
          >
            {status.loaded ? "Remove Sample Data" : "Load sample data"}
          </button>
        </div>
        {feedback}
      </section>
    );
  return (
    <section className="setup stack">
      <span className="tag hot">01 / Your private workspace</span>
      <h1>
        Where would you <em>begin?</em>
      </h1>
      <p>
        Only you can see these records. Choose a starting point and change it later in Workspace settings.
      </p>
      <div className="split">
        {(
          [
            [
              "load",
              "Explore with sample data",
              "Edit 20 fictional profiles and 10 openings. Compare matches and build your first learning roadmap.",
            ],
            [
              "empty",
              "Start from scratch",
              "Import your first resume, define a role and rank your own talent pool. Add samples whenever you like.",
            ],
          ] as const
        ).map(([action, title, detail]) => (
          <button
            key={action}
            className="panel stack choice"
            disabled={!!busy}
            onClick={() => choose(action)}
          >
            <span className="between tag hot">
              {action === "load" ? <Layers /> : <Plus />}
              {action === "load" ? "20 profiles / 10 roles" : "Empty workspace"}
            </span>
            <span className={"mini " + action} aria-hidden="true">
              {[94, 78, 62, 42].map((n) => (
                <i key={n} style={{ width: n + "%" }} />
              ))}
            </span>
            <strong>
              {title} <ArrowUpRight size={22} />
            </strong>
            <span className="muted">{detail}</span>
          </button>
        ))}
      </div>
      {feedback}
    </section>
  );
}
