import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { distribution, round } from './paint-perf-stats.mjs';

const keys = ['firstPaintMs', 'largestPaintMs', 'editorMs', 'reactMs', 'longTaskMs'];

export function summarizeStartup(samples) {
  return Object.fromEntries(keys.map((key) => [key, distribution(samples.map((sample) => sample.timing[key]))]));
}

// Compressed size of the scripts and styles that the page asked for before it was ready.
export async function startupTransfers(root, files) {
  const totals = { scripts: 0, scriptKB: 0, styles: 0, styleKB: 0 };
  for (const path of files) {
    const kind = path.endsWith('.js') ? 'script' : path.endsWith('.css') ? 'style' : null;
    if (!kind) continue;
    totals[kind + 's']++;
    totals[kind + 'KB'] += gzipSync(await readFile(join(root, path)), { level: 9 }).length / 1000;
  }
  return { ...totals, scriptKB: round(totals.scriptKB), styleKB: round(totals.styleKB) };
}

const limits = {
  1: { firstPaintMs: 1000, reactMs: 2000 },
  4: { firstPaintMs: 2500, reactMs: 6000 },
};
const transferLimits = { scriptKB: 270, styleKB: 20 };

export function startupMisses(slowdown, summary, transfers) {
  const over = (name, value, limit) => (value > limit ? [name + ' ' + value + ' over ' + limit] : []);
  return [
    ...Object.entries(limits[slowdown]).flatMap(([key, limit]) =>
      over(slowdown + 'x ' + key + ' p95', summary[key].p95, limit),
    ),
    ...Object.entries(transferLimits).flatMap(([key, limit]) => over(key, transfers[key], limit)),
  ];
}
