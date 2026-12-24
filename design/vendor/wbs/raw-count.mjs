// Counts raw colors in one UI file. raw-values.mjs compares the counts with the baseline of the repo.
const cssHex = /(?<![\w-])#(?:[0-9a-fA-F]{3}){1,2}\b|\brgba?\(|\bhsla?\(/g;
const code = /["'`]#(?:[0-9a-fA-F]{3}){1,2}["'`]|\brgba?\(/g;
const patterns = {
  ".css": cssHex,
  ".ts": code,
  ".tsx": code,
  ".kt": /\b0x[0-9A-Fa-f]{8}\b|Color\.parseColor\(|Color\.rgb\(/g,
};

const hex = "#(?:[0-9a-fA-F]{3,4}){1,2}(?![\\w-])";
// "rgb(var(--panel) / 0.7)" is a tint of a role.
const call = "(?<![a-zA-Z-])(?:rgb|hsl)a?\\((?!\\s*var\\()";
/** Any color. For places that hold only style, where a class string joins its parts with "_". */
const anyColor = new RegExp(`(?<![a-zA-Z0-9&-])${hex}|${call}`, "g");
/** A hex only when it fills a whole string, since "#615" in a sentence is no color. */
const quoted = new RegExp(`(["'\`])${hex}\\1|${call}`, "g");
const count = (text, pattern) => text.match(pattern)?.length ?? 0;

const nested = "\\{(?:[^{}]|\\{(?:[^{}]|\\{[^{}]*\\})*\\})*\\}";
const value = `\\s*=\\s*(?:"[^"]*"|'[^']*'|\`[^\`]*\`|${nested})`;
const styled = new RegExp(`(?<=\\s)(?:style|class|class:list)${value}`, "g");
const link = new RegExp(`(?<=\\s)(?:xlink:)?href${value}`, "g");

/** An Astro file holds TypeScript, markup, scripts and CSS. Each part has its own rule. */
function countAstro(text) {
  let sum = 0;
  const take = (source, part, read) =>
    source.replace(part, (...found) => {
      sum += read(found[0]);
      return " ";
    });
  let rest = take(text, /^\s*---\r?\n[\s\S]*?\n---/, (part) => count(part, quoted));
  rest = rest.replace(/<!--[\s\S]*?-->/g, " ");
  rest = take(rest, /<style\b[\s\S]*?<\/style\s*>/gi, (part) => {
    const css = part.replace(/^<[^>]*>/, "").replace(/\/\*[\s\S]*?\*\//g, " ");
    // The text before a brace is a selector, where "#add" is an id.
    return count(css.replace(/[^{};]*\{/g, "{"), anyColor);
  });
  rest = take(rest, /<script\b[\s\S]*?<\/script\s*>/gi, (part) => count(part, quoted));
  rest = take(rest, styled, (part) => count(part, anyColor));
  return sum + count(rest.replace(link, " "), quoted);
}

/** The file types the check reads. */
export const reads = (extension) => extension === ".astro" || Object.hasOwn(patterns, extension);

export function countRaw(text, extension) {
  if (extension === ".astro") return countAstro(text);
  const pattern = patterns[extension];
  if (!pattern) return 0;
  const lines = text.split("\n").filter((line) => extension !== ".css" || line.includes(":"));
  return lines.reduce((sum, line) => sum + count(line, pattern), 0);
}
