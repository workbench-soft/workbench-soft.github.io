// Checks a vendored Workbench Soft design snapshot against its manifest.
// Copied into consumer repos as design/vendor/wbs/verify.mjs by design/sync.mjs. Do not edit there.
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const hashText = (text) =>
  createHash("sha256").update(text.replace(/\r\n/g, "\n")).digest("hex");

export function verifySnapshot(directory) {
  const problems = [];
  const manifestPath = join(directory, "manifest.json");
  if (!existsSync(manifestPath)) return [`missing ${manifestPath}`];
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  if (!/^[a-f0-9]{40}$/.test(manifest.sourceRevision ?? "")) {
    problems.push("manifest.json has no exact sourceRevision");
  }
  const files = manifest.files ?? {};
  for (const [name, expected] of Object.entries(files)) {
    const path = join(directory, name);
    if (!existsSync(path)) problems.push(`missing ${name}`);
    else if (hashText(readFileSync(path, "utf8")) !== expected) {
      problems.push(`${name} differs from the synced copy; rerun design-sync`);
    }
  }
  for (const name of readdirSync(directory)) {
    if (name !== "manifest.json" && !(name in files)) problems.push(`unexpected ${name}`);
  }
  return problems;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const directory = process.argv[2] ?? fileURLToPath(new URL(".", import.meta.url));
  const problems = verifySnapshot(directory);
  for (const problem of problems) console.error(`design snapshot: ${problem}`);
  if (problems.length) process.exit(1);
  console.log("design snapshot: ok");
}
