import { readFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { expect, it } from 'vitest';
import { buildPaintEngine, engineOutput } from '../../scripts/build-paint-engine.mjs';

it('ships the exact standalone editor bundle without a runtime import waterfall', async () => {
  const built = await buildPaintEngine();
  expect(await readFile(engineOutput, 'utf8')).toBe(built.code);
  expect(built.imports).toEqual([]);
  expect(built.inputs.filter((path) => path.startsWith('public/paint/modules/'))).toEqual([]);
  expect(built.contributingInputs).toContain('src/paint/editor/liquify-port.ts');
  expect(built.contributingInputs).toContain('src/paint/editor/liquify-local-session.ts');
  expect(built.contributingInputs).toContain('src/paint/editor/liquify-runtime-loader.ts');
  expect(built.inputs.filter((path) => /(?:^|\\/)liquify-(?:raster-session|layer-transaction)\\.ts$/.test(path))).toEqual(
    [],
  );
  // Standalone generated modules remain available, but must not duplicate canonical document and raster code in this bundle.
  for (const module of [
    'flood-fill',
    'layer-transform',
    'raster-surface',
    'dirty-region',
    'project-format',
    'text-metadata',
    'project-encoding',
    'project-decoding',
    'project-retained-png',
    'recovery-encoder',
    'recovery-raster-storage',
    'raster-transform-storage',
  ]) {
    expect(built.contributingInputs).toContain('src/paint/engine/' + module + '.ts');
    expect(built.contributingInputs).not.toContain('public/paint/modules/' + module + '.js');
  }
  expect(
    built.inputs.filter((path) => /(?:^|\/)inpaint-(?:generation|transport|seam|popover)\.[jt]s$/.test(path)),
  ).toEqual([]);
  expect(built.inputs.some((path) => /(?:^|\/)repair-worker\.[jt]s$/.test(path))).toBe(false);
  expect(
    built.inputs.filter((path) =>
      /(?:^|\/)(?:retouch-session|spot-healing|healing-brush|smudge-dab)\.[jt]s$/.test(path),
    ),
  ).toEqual([]);
  // The editor shares blend constants; room and transport code must stay lazy.
  expect(built.inputs.filter((path) => /(?:^|\/)collaboration\//.test(path))).toEqual([
    'src/paint/collaboration/layer-metadata.ts',
  ]);
  expect(built.inputs.some((path) => /(?:^|\/)yjs(?:\/|@)/.test(path))).toBe(false);
  expect(built.inputs.some((path) => /(?:^|\/)engine\/file-drop(?:-policy|-dialog)?\.ts$/.test(path))).toBe(false);
  expect(built.inputs.some((path) => /(?:^|\/)engine\/model-store\.ts$/.test(path))).toBe(false);
  expect(built.inputs.some((path) => /(?:^|\/)(?:export-rgba-png)\.[jt]s$/.test(path))).toBe(false);
  expect(built.inputs.some((path) => /(?:^|\/)model-(?:removal|download)\.[jt]s$/.test(path))).toBe(false);
  expect(gzipSync(built.code).byteLength).toBeLessThan(90_000);
});
