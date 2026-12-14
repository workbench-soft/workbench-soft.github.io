// Ratchet on raw colors in UI code: node design/vendor/wbs/raw-values.mjs [--update]
// Copied into consumer repos by design/sync.mjs. Reads design/raw-values.json in the repo:
// { "roots": ["src"], "baseline": { "src/old.css": 3 }, "domain": { "src/chart.ts": "why" } }.
// Counts may only shrink. Domain files hold data or brand art, not UI chrome, and need a reason.
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const skip = /(^|\/)(node_modules|build|dist|vendor|\.git)(\/|$)|\.test\.|\.spec\./;
const cssHex = /(?<![\w-])#(?:[0-9a-fA-F]{3}){1,2}\b|\brgba?\(|\bhsla?\(/g;
const patterns = {
  ".css": cssHex,
  ".ts": /["'`]#(?:[0-9a-fA-F]{3}){1,2}["'`]|\brgba?\(/g,
  ".tsx": /["'`]#(?:[0-9a-fA-F]{3}){1,2}["'`]|\brgba?\(/g,
  ".kt": /\b0x[0-9A-Fa-f]{8}\b|Color\.parseColor\(|Color\.rgb\(/g,
};

export function countRaw(text, extension) {
  const pattern = patterns[extension];
  if (!pattern) return 0;
  const lines = text.split("\n").filter((line) => extension !== ".css" || line.includes(":"));
  return lines.reduce((sum, line) => sum + (line.match(pattern)?.length ?? 0), 0);
}

function walk(root, directory, found) {
  if (!existsSync(directory)) return found;
  for (const name of readdirSync(directory)) {
    const path = join(directory, name);
    const key = relative(root, path).replaceAll("\\", "/");
    if (skip.test(key)) continue;
    if (statSync(path).isDirectory()) walk(root, path, found);
    else if (patterns[extname(name)]) {
      const count = countRaw(readFileSync(path, "utf8"), extname(name));
      if (count) found[key] = count;
    }
  }
  return found;
}

export function checkRaw(root, config) {
  const found = {};
  for (const folder of config.roots) walk(root, join(root, folder), found);
  for (const [path, reason] of Object.entries(config.domain ?? {})) {
    if (typeof reason !== "string" || reason.trim().length < 10) {
      throw new Error(`domain ${path} needs a reason`);
    }
    delete found[path];
  }
  const baseline = config.baseline ?? {};
  const grown = Object.entries(found)
    .filter(([path, count]) => count > (baseline[path] ?? 0))
    .map(([path, count]) => `${path}: ${count} raw colors, baseline ${baseline[path] ?? 0}`);
  const shrunk = Object.fromEntries(
    Object.entries(baseline)
      .map(([path, count]) => [path, Math.min(count, found[path] ?? 0)])
      .filter(([, count]) => count > 0),
  );
  return { found, grown, shrunk };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = process.cwd();
  const configPath = join(root, "design", "raw-values.json");
  const config = JSON.parse(readFileSync(configPath, "utf8"));
  const { grown, shrunk } = checkRaw(root, config);
  if (process.argv.includes("--update")) {
    if (grown.length) console.error("raw colors: --update only lowers the baseline");
    writeFileSync(configPath, JSON.stringify({ ...config, baseline: shrunk }, null, 2) + "\n");
  }
  for (const line of grown) console.error(`raw colors: ${line}; use a --wbs-color-* role`);
  if (grown.length) process.exit(1);
  console.log("raw colors: no new raw colors");
}
