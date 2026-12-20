// Offline, redacted checks for known deployment secrets and common credential formats.
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { config } from "dotenv";
config({ quiet: true });
const secrets = ["GEMINI_API_KEY", "CLERK_SECRET_KEY", "SUPABASE_SECRET_KEY", "IMPORT_CLERK_TOKEN"]
  .map((name) => process.env[name])
  .filter((v) => v && v.length >= 12);
const patterns = [
  /(?:sb_secret_|sk_(?:live|test)_|AIza|AQ\.|ghp_|github_pat_)[a-zA-Z0-9_.-]{22,}/,
  /-----BEGIN (?:OPENSSH |RSA |EC )?PRIVATE KEY-----/,
  /eyJ[A-Za-z0-9_-]{15,}\.eyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{30,}/,
  /postgres(?:ql)?:\/\/[^:\s/]+:[a-zA-Z0-9_-]{12,}@/,
];
let matches = 0;
function scan(bytes, label) {
  const value = bytes.toString("latin1");
  if (secrets.some((secret) => value.includes(secret)) || patterns.some((pattern) => pattern.test(value))) {
    console.error("Review potential credential in", label);
    matches++;
  }
}
const git = (...args) => execFileSync("git", args, { maxBuffer: 128 * 1024 * 1024 });
const objects = git("rev-list", "--objects", "--all", "--no-object-names");
const pack = execFileSync("git", ["cat-file", "--batch"], { input: objects, maxBuffer: 256 * 1024 * 1024 });
let count = 0;
for (let pos = 0; pos < pack.length; ) {
  const next = pack.indexOf(10, pos);
  const [hash, kind, length] = pack.toString("ascii", pos, next).split(" ");
  if (!length || next < 0) throw Error("Invalid Git object");
  const end = next + 1 + Number(length);
  if (kind !== "tree") {
    scan(pack.subarray(next + 1, end), "Git object " + hash.slice(0, 10));
    count++;
  }
  pos = end + 1;
}
for (const path of git("ls-files", "-z").toString().split("\0").filter(Boolean)) {
  if (existsSync(path)) scan(readFileSync(path), path);
}
for (const dir of ["dist", "build"]) {
  if (!existsSync(dir)) throw Error("Run npm run build first");
  for (const entry of readdirSync(dir, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const path = join(entry.parentPath, entry.name);
    scan(readFileSync(path), path);
  }
}
console.log(
  "Checked",
  count,
  "reachable non-tree objects, tracked files and build outputs. Findings",
  matches,
);
if (matches) process.exitCode = 1;
