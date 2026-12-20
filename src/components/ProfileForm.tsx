import { useState } from "react";
import { Check } from "lucide-react";
import type { Candidate } from "../types";
import { useRequest, terms } from "../api";
import { Notice } from "../ui";

export default function ProfileForm({
  initial,
  onSaved,
}: {
  initial?: Candidate;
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
          const { candidate } = await request<{ candidate: Candidate }>("candidates", {
            candidate_id: get("id"),
            name: get("name"),
            education: get("education"),
            experience: Number(get("years")),
            skills: terms(get("skills")),
            certifications: terms(get("certs")),
          });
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
            required
            pattern="[A-Za-z0-9_\-]+"
            title="Use letters, digits, underscores or hyphens"
            defaultValue={initial?.candidate_id}
          />
        </label>
        <label>
          Full name
          <input name="name" required defaultValue={initial?.name} />
        </label>
        <label>
          Education
          <input name="education" defaultValue={initial?.education} />
        </label>
        <label>
          Experience in years
          <input
            name="years"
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
      <Notice error={error} />
      <button className="action primary" disabled={busy}>
        {busy ? "Saving…" : "Save candidate"} <Check size={18} />
      </button>
    </form>
  );
}
