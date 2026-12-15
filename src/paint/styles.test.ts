import { readFileSync } from 'node:fs';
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
  });
});
