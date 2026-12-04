import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const root = new URL('../../public/paint/', import.meta.url);

describe('Paint module boundaries', () => {
  it('keeps extracted application modules within the 100-line budget', () => {
    const modules = new URL('modules/', root);
    for (const name of readdirSync(modules).filter((file) => file.endsWith('.js'))) {
      const code = readFileSync(new URL(name, modules), 'utf8');
      expect(code.trimEnd().split('\n').length, name).toBeLessThanOrEqual(100);
    }
  });

  it('keeps React UI modules within the 100-line budget', () => {
    const ui = new URL('./ui/', import.meta.url);
    for (const name of readdirSync(ui).filter((file) => /\.tsx?$/.test(file))) {
      expect(readFileSync(new URL(name, ui), 'utf8').trimEnd().split('\n').length, name).toBeLessThanOrEqual(100);
    }
  });

  it('keeps stylesheet sources within the 100-line budget', () => {
    const styles = new URL('./styles/', import.meta.url);
    for (const name of readdirSync(styles).filter((file) => file.endsWith('.css'))) {
      expect(readFileSync(new URL(name, styles), 'utf8').trimEnd().split('\n').length, name).toBeLessThanOrEqual(100);
    }
  });

  it('keeps cache tests, fixtures, contracts and benchmarks within the 100-line budget', () => {
    const paths = [
      'src/paint/model-cache.test.ts',
      'src/paint/engine/model-cache-types.ts',
      'src/paint/engine/model-download.ts',
      'scripts/paint-browser-model-cache.mjs',
      'scripts/paint-browser-storage.mjs',
    ];
    for (const [directory, pattern] of [
      ['src/paint/', /^model-(download|weight|disk|runtime-(cache|integrity|storage|cancellation|progress))[-.]/],
      ['scripts/', /^paint-model-cache-benchmark.*\.mjs$/],
    ] as const) {
      for (const name of readdirSync(new URL('../../' + directory, import.meta.url))) {
        if (pattern.test(name)) paths.push(directory + name);
      }
    }
    for (const path of paths) {
      const source = readFileSync(new URL('../../' + path, import.meta.url), 'utf8');
      expect(source.trimEnd().split('\n').length, path).toBeLessThanOrEqual(100);
    }
  });

  it('loads the same external engine from the HTML shell', () => {
    const html = readFileSync(new URL('index.html', root), 'utf8');
    expect(html).toContain('<script type="module" src="./editor-engine.js"></script>');
    expect(html).not.toContain('function renderDocument(');
  });

  it('loads actual module workers instead of serializing executable functions', () => {
    const engine = readFileSync(new URL('editor-engine.js', root), 'utf8');
    for (const name of ['inpaint-worker.js', 'upscale-worker.js']) {
      expect(engine).toContain("new Worker(new URL('./" + name + "', location.href), { type: 'module' })");
      expect(readFileSync(new URL(name, root), 'utf8')).toContain('self.onmessage');
    }
    expect(engine).not.toContain('localInpaint.toString()');
    expect(engine).not.toContain('fn.toString()');
  });
});
