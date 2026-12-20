import { useState } from "react";
import { Check } from "lucide-react";
import type { Candidate } from "../types";
import { useRequest, terms } from "../api";
import { Notice } from "../ui";

export default function ProfileForm({
  initial,
  editing = false,
  onSaved,
}: {
  initial?: Candidate;
  editing?: boolean;
  onSaved: (value: Candidate) => void;
}) {
  const request = useRequest();
  const [busy, setBusy] = useState(false),
    [error, fail] = useState("");
  return (
    <form
      className="stack"
      onSubmit={async (e) => {
        e.preventDefault();
        const fields = new FormData(e.currentTarget);
        const get = (key: string) => String(fields.get(key) || "").trim();
        if (!get("id") || !get("name")) return fail("Enter an ID and a name.");
        setBusy(true);
        fail("");
        try {
          const { candidate } = await request<{ candidate: Candidate }>(
            editing ? "candidates/" + initial.candidate_id : "candidates",
            {
              candidate_id: get("id"),
              name: get("name"),
              education: get("education"),
              experience: Number(get("years")),
              skills: terms(get("skills")),
              project: get("project"),
              email: get("email"),
              certifications: terms(get("certs")),
            },
            undefined,
            editing ? "PUT" : "POST",
          );
          onSaved(candidate);
        } catch (err) {
          fail(err.message);
        } finally {
          setBusy(false);
        }
      }}
    >
      <div className="split">
        <label>
          Candidate ID
          <input
            name="id"
            readOnly={editing}
            maxLength={64}
            required
            pattern="[A-Za-z0-9_\-]+"
            title="Use letters, digits, underscores or hyphens"
            defaultValue={initial?.candidate_id}
          />
        </label>
        <label>
          Full name
          <input name="name" maxLength={160} required defaultValue={initial?.name} />
        </label>
        <label>
          Education
          <input name="education" maxLength={300} defaultValue={initial?.education} />
        </label>
        <label>
          Experience in years
          <input
            name="years"
            max={100}
            type="number"
            min="0"
            step="any"
            required
            defaultValue={initial?.experience ?? 0}
          />
        </label>
      </div>
      <label>
        Skills · comma or semicolon separated
        <input name="skills" defaultValue={initial?.skills.join(", ")} />
      </label>
      <label>
        Certifications · optional
        <input name="certs" defaultValue={initial?.certifications.filter((c) => c !== "None").join(", ")} />
      </label>
      <label>Project experience · optional
        <textarea name="project" maxLength={600} defaultValue={initial?.project || ""} />
      </label>
      <label>Email · optional
        <input name="email" type="email" maxLength={254} defaultValue={initial?.email || ""} />
      </label>
      <Notice error={error} />
      <button className="action primary" disabled={busy}>
        {busy ? "Saving…" : "Save candidate"} <Check size={18} />
      </button>
    </form>
  );
}
