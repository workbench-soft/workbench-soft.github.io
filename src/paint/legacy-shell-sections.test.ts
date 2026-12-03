import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { legacyPaintSections } from './build/legacy-shell-sections.mjs';

describe('Paint transitional shell', () => {
  it('retains only the unmigrated sections, not the header, tools, viewport, footer or engine entry', () => {
    const html = readFileSync(new URL('../../public/paint/index.html', import.meta.url), 'utf8');
    const sections = legacyPaintSections(html);
    expect(sections.dialogs).toContain('id="recoveryPanel"');
    const retained = Object.values(sections).join('');
    expect(retained).not.toContain('id="recentFiles"');
    expect(retained).not.toContain('<header>');
    expect(retained).not.toContain('class="tools"');
    expect(retained).not.toContain('data-tool="brush"');
    expect(retained).not.toContain('id="viewport"');
    expect(retained).not.toContain('<footer>');
    expect(retained).not.toContain('class="options"');
    expect(retained).not.toContain('id="layerList"');
    expect(retained).not.toContain('src="./editor-engine.js"');
  });

  it('fails the build rather than silently dropping a section', () => {
    expect(() => legacyPaintSections('<body><main></main></body>')).toThrow('shell contract');
  });
});
