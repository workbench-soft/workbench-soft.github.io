import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { afterEach, expect, it } from 'vitest';
import { firstLoadSizes, overLimits } from './kinetic-first-load-budget-check.ts';

let dist = '';
afterEach(() => rmSync(dist, { recursive: true, force: true }));

function site(files: Record<string, string>) {
  dist = mkdtempSync(join(tmpdir(), 'kinetic-load-'));
  mkdirSync(join(dist, '_astro'));
  mkdirSync(join(dist, 'kinetic'));
  writeFileSync(join(dist, 'kinetic/index.html'), '<script type="module" src="/games/_astro/page.A1.js"></script>');
  for (const [name, code] of Object.entries(files)) writeFileSync(join(dist, '_astro', name), code);
}
const gz = (...codes: string[]) => codes.reduce((sum, code) => sum + gzipSync(code, { level: 9 }).length, 0);

it('counts the page, each screen and its static imports, and skips what loads later', () => {
  const files = {
    'page.A1.js': `import "./shared.B2.js";const m=()=>import("./mount-main-menu.C3.js");const w=()=>import('./mount-workshop.D4.js');`,
    'shared.B2.js': 'export const shared = 1;',
    'mount-main-menu.C3.js': 'import { shared } from "./shared.B2.js";export const menu = shared;',
    'mount-workshop.D4.js': 'import "./editor.E5.js";const later=()=>import("./dialog.F6.js");',
    'editor.E5.js': 'export const editor = "x".repeat(40);',
    'dialog.F6.js': 'export const dialog = "y".repeat(4000);',
  };
  site(files);
  const base = [files['page.A1.js'], files['shared.B2.js']];
  expect(firstLoadSizes(dist)).toEqual({
    menu: gz(...base, files['mount-main-menu.C3.js']),
    workshop: gz(...base, files['mount-workshop.D4.js'], files['editor.E5.js']),
  });
});

it('names each screen over its limit and fails when a screen chunk is missing', () => {
  expect(overLimits({ menu: 301, workshop: 200 }, { menu: 300, workshop: 200 })).toEqual([
    'menu: 301 bytes, limit 300',
  ]);
  site({ 'page.A1.js': 'const m=()=>import("./mount-main-menu.C3.js");', 'mount-main-menu.C3.js': '' });
  expect(() => firstLoadSizes(dist)).toThrow('no mount-workshop chunk');
});
