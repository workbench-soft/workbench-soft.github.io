import { measureCompositionColorScopes } from '../src/paint/engine/color-correction-composition-scopes.js';
import { prepareCompositionCorrection } from '../src/paint/engine/color-correction-composition.js';
import { renderColorCorrection } from '../src/paint/engine/color-correction-raster.js';
import { calculateColorScopes } from '../src/paint/engine/color-correction-scopes.js';
import { scopeStripPixels } from '../src/paint/engine/color-correction-scope-rows.js';
import type { CorrectionStack } from '../src/paint/engine/color-correction-stack.js';
import {
  size,
  makeCanvas,
  noop,
  source,
  read,
  recipe,
  record,
  selection,
  equalScopes,
  rejects,
} from './paint-browser-full-scopes-fixture.js';

export async function verifyCompositionScopeTarget(allowed = 0) {
  const canvas = source(19);
  const second = source(57);
  const hidden = source(71);
  const stack: CorrectionStack = { version: 3, records: [record('4', -0.25, true), record('5', 2, false)] };
  const layerStack: CorrectionStack = { version: 3, records: [record('1', 0.25, true, selection().mask)] };
  const created: HTMLCanvasElement[] = [];
  let maxPixels = 0;
  const factory = () => {
    const canvas = makeCanvas();
    created.push(canvas);
    return canvas;
  };
  const assertReleased = () => {
    if (created.some((canvas) => canvas.width !== 0 || canvas.height !== 0)) throw new Error('Scope canvas leak.');
  };
  const yieldControl = () => {
    maxPixels = Math.max(maxPixels, ...created.map((canvas) => canvas.width * canvas.height));
    if (maxPixels > scopeStripPixels) throw new Error('Scope canvas exceeds strip budget.');
    return Promise.resolve();
  };
  for (const blend of ['source-over', 'multiply', 'destination-in', 'copy'] as const) {
    const layers = [
      { canvas, visible: true, opacity: 0.7, blend: 'source-over' as const, colorCorrection: layerStack },
      { canvas: second, visible: true, opacity: 0.6, blend },
      { canvas: hidden, visible: false, opacity: 1, blend: 'source-over' as const },
    ];
    const staged = await prepareCompositionCorrection(layers, size, stack, makeCanvas, noop);
    const before = read(staged);
    for (const enabled of [false, true]) {
      const settings = recipe(0.15);
      const expected = calculateColorScopes({
        ...size,
        pixels: enabled ? renderColorCorrection(before, settings) : before,
      });
      const result = await measureCompositionColorScopes(
        { layers, size, preceding: stack, makeCanvas: factory, assertCurrent: noop, yieldControl },
        { settings, enabled },
      );
      equalScopes(result, expected, allowed);
      assertReleased();
    }
    staged.width = staged.height = 0;
  }
  let active = true;
  const layers = [{ canvas, visible: true, opacity: 1, blend: 'source-over' as const, colorCorrection: layerStack }];
  await rejects(
    measureCompositionColorScopes(
      {
        layers,
        size,
        makeCanvas: factory,
        assertCurrent() {
          if (!active) throw new Error('Stale scope target.');
        },
        yieldControl() {
          active = false;
          return yieldControl();
        },
      },
      { settings: recipe(0), enabled: false },
    ),
    'Stale scope target.',
  );
  assertReleased();
  return { cases: 9, scratchCanvases: created.length, maxPixels };
}
