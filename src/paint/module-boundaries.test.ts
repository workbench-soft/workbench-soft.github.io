import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { paintBudgetOverages, physicalLines } from './module-budget-paths';
import { ambientBrowserViolations } from './module-ambient-browser';
import { paintEngineModules } from '../../scripts/paint-engine-modules.mjs';

const root = new URL('../../public/paint/', import.meta.url);

describe('Paint module boundaries', () => {
  it('keeps feature code, tests, fixtures and generated runtime within 100 physical lines', () => {
    expect(physicalLines('first\n\n')).toBe(2);
    expect(paintBudgetOverages()).toEqual([]);
  });

  it('keeps canonical engine modules free of ambient document and window globals', () => {
    const root = new URL('../../', import.meta.url);
    const paths = paintEngineModules.map((name) => 'src/paint/engine/' + name + '.ts');
    expect(ambientBrowserViolations(root, paths)).toEqual([]);
  });

  it('loads the same external engine from the HTML shell', () => {
    const html = readFileSync(new URL('index.html', root), 'utf8');
    expect(html).toContain('<script type="module" src="./editor-engine.js"></script>');
    expect(html).not.toContain('function renderDocument(');
  });

  it('loads actual module workers instead of serializing executable functions', () => {
    for (const [name, source] of [
      ['inpaint-worker.js', 'inpaint-state.ts'],
      ['upscale-worker.js', 'upscale-start.ts'],
    ]) {
      const adapter = readFileSync(new URL('./editor/' + source, import.meta.url), 'utf8');
      expect(adapter).toContain("new Worker(new URL('./" + name + "', location.href), { type: 'module' })");
      expect(readFileSync(new URL(name, root), 'utf8')).toContain('self.onmessage');
      expect(adapter).not.toContain('localInpaint.toString()');
      expect(adapter).not.toContain('fn.toString()');
    }
  });
});
