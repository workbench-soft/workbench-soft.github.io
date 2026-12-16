import { appendFileSync, cpSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { buildPaintCss, output } from '../../scripts/sync-paint-css.mjs';

describe('Paint CSS bundle', () => {
  it('ships a single deterministic stylesheet from the small source modules', () => {
    expect(readFileSync(output, 'utf8')).toBe(buildPaintCss());
    const html = readFileSync(new URL('../../public/paint/index.html', import.meta.url), 'utf8');
    expect(html).toContain('href="./styles/paint.css"');
    expect(html).toContain('href="./styles/photo-drop-cue.css"');
    const shell = readFileSync(new URL('../pages/paint/editor-shell.astro', import.meta.url), 'utf8');
    expect(shell).toContain('href="/paint/styles/photo-drop-cue.css"');
    expect(html).not.toContain('<style>');
    expect(buildPaintCss()).toContain('[data-wbs-theme=paint-dark]');
  });
  it('rejects changed token bytes or a missing required catalog before generation', () => {
    const snapshot = fileURLToPath(new URL('../../design/vendor/wbs/', import.meta.url));
    const temporary = mkdtempSync(join(tmpdir(), 'paint-design-'));
    const copy = join(temporary, 'snapshot');
    try {
      cpSync(snapshot, copy, { recursive: true });
      expect(buildPaintCss(copy)).toBe(buildPaintCss());
      appendFileSync(join(copy, 'tokens.css'), '\n/* changed */');
      expect(() => buildPaintCss(copy)).toThrow('tokens.css differs from the synced copy');
      rmSync(join(copy, 'catalog.json'));
      expect(() => buildPaintCss(copy)).toThrow('missing or non-regular catalog.json');
    } finally {
      rmSync(temporary, { recursive: true, force: true });
    }
  });
});
