import { useRef, useState } from "react";
import { FileText, FileUp, X, ArrowRight } from "lucide-react";
import { useRequest } from "../api";
import type { Candidate } from "../types";
import { Heading, Notice } from "../ui";
import ProfileForm from "./ProfileForm";
import "./upload.css";

const sample =
  "Sample Applicant\nBachelor of Science in Computing\n3 years in web development\nSkills: JavaScript, React, CSS, Git, SQL";
const valid = (text: string) => new Blob([JSON.stringify({ text })]).size < 102400;
type Parsed = { method: string; candidate: Candidate };
export default function UploadView({ onCandidateAdded }: { onCandidateAdded: (person: Candidate) => void }) {
  const request = useRequest();
  const [text, update] = useState(""),
    [filename, setFile] = useState(""),
    [busy, setBusy] = useState(""),
    [drag, setDrag] = useState(false);
  const [error, fail] = useState(""),
    [profile, preview] = useState<Parsed>(),
    [saved, save] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  function change(value: string, name = "") {
    update(value);
    setFile(name);
    preview(undefined);
    save(false);
    fail(valid(value) ? "" : "Text exceeds the 100 KB request limit.");
  }
  async function read(files: FileList) {
    setDrag(false);
    if (busy || !files.length) return;
    const file = files[0];
    if (
      files.length !== 1 ||
      !file.name.toLowerCase().endsWith(".txt") ||
      (file.type && file.type !== "text/plain") ||
      file.size > 100000
    )
      return fail("Choose one .txt file up to 100 KB.");
    setBusy("Reading file…");
    try {
      const content = new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer());
      if (content.includes("\0") || content.trim().length < 5)
        fail("Use a readable text file with at least five characters.");
      else change(content, file.name);
    } catch {
      fail("Couldn’t read this file. Try pasting the text.");
    } finally {
      setBusy("");
    }
  }
  async function parse() {
    if (text.trim().length < 5) return fail("Enter at least five characters.");
    setBusy("Extracting profile…");
    fail("");
    try {
      preview(await request<Parsed>("parse-resume", { text }));
    } catch (e) {
      fail(e.message);
    } finally {
      setBusy("");
    }
  }
  return (
    <>
      <Heading
        title="Import a resume"
        actions={
          <button className="link" disabled={!!busy} onClick={() => change(sample)}>
            Load sample <FileText size={17} />
          </button>
        }
      >
        Review the extracted details before adding a candidate.
      </Heading>
      <div className="split">
        <section className="stack">
          <input
            type="file"
            aria-label="Resume file"
            hidden
            ref={input}
            accept=".txt,text/plain"
            onChange={(e) => {
              read(e.target.files!);
              e.target.value = "";
            }}
          />
          <button
            className={"drop " + (drag ? "over" : "")}
            disabled={!!busy}
            onDrop={(e) => {
              e.preventDefault();
              read(e.dataTransfer.files);
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setDrag(true);
            }}
            onDragLeave={() => setDrag(false)}
            onClick={() => input.current?.click()}
          >
            <FileUp size={34} strokeWidth={1.4} />
            <strong>{filename || "Drop a resume or browse"}</strong>
            <span>Plain text (.txt) · 100 KB maximum</span>
          </button>
          <label>
            <span className="between">
              Resume text <span>{text.length.toLocaleString()} characters</span>
            </span>
            <textarea
              rows={8}
              disabled={!!busy}
              placeholder="Paste a resume here or choose a file above."
              value={text}
              onChange={(e) => change(e.target.value)}
            />
          </label>
          <p className="muted">
            When Gemini is configured, extraction sends this text to Google. Only submit resumes you have
            permission to process.
          </p>
          <div className="actions">
            <button className="action primary" disabled={!!busy || !!profile || !valid(text)} onClick={parse}>
              Extract profile <ArrowRight size={17} />
            </button>
            {text && (
              <button className="link" disabled={!!busy} onClick={() => change("")}>
                Clear <X size={16} />
              </button>
            )}
          </div>
          <Notice error={error} />
        </section>
        <section className="panel stack" aria-live="polite">
          <div className="tag hot">02 / Review</div>
          {busy ? (
            <div className="pending">{busy}</div>
          ) : saved ? (
            <>
              <h2>Candidate saved</h2>
              <p>This profile is available for ranking.</p>
              <div className="actions">
                <a className="action primary" href="#/candidates">
                  View candidates
                </a>
                <a className="action" href="#/ranking">
                  View rankings
                </a>
                <button className="link" onClick={() => change("")}>
                  Import another
                </button>
              </div>
            </>
          ) : profile ? (
            <>
              <h2>Check the details</h2>
              <p>{profile.method}</p>
              {profile.method.includes("unavailable") && (
                <button className="link" onClick={parse}>
                  Retry extraction
                </button>
              )}
              <ProfileForm
                initial={profile.candidate}
                onSaved={(c) => {
                  save(true);
                  onCandidateAdded(c);
                }}
              />
            </>
          ) : (
            <>
              <h2>Profile preview</h2>
              <p>
                Extract a resume to check the name, experience, education, skills and certifications here.
              </p>
              <div className="paper-art" aria-hidden="true">
                <FileText size={84} strokeWidth={0.65} />
              </div>
              <a className="link" href="#/candidates?add=1">
                Enter a profile manually <ArrowRight size={16} />
              </a>
            </>
          )}
        </section>
      </div>
    </>
  );
}
