import { measureLayerColorScopes } from '../src/paint/engine/color-correction-layer-scopes.js';
import { renderColorCorrection } from '../src/paint/engine/color-correction-raster.js';
import { calculateColorScopes } from '../src/paint/engine/color-correction-scopes.js';
import {
  size,
  noop,
  yieldControl,
  source,
  read,
  recipe,
  record,
  selection,
  equalBytes,
  equalScopes,
  rejects,
} from './paint-browser-full-scopes-fixture.js';

export async function verifyLayerScopeTarget() {
  const canvas = source(19);
  const original = read(canvas);
  const { mask, full } = selection();
  const preceding = [record('1', 0.25, true, mask), record('2', -0.8, false), record('3', -0.2, true)];
  const adjusted = renderColorCorrection(
    renderColorCorrection(original, preceding[0].recipe, full),
    preceding[2].recipe,
  );
  const draft = recipe(0.35);
  const target = { source: canvas, preceding, mask, assertCurrent: noop, yieldControl };
  for (const enabled of [true, false]) {
    const expected = calculateColorScopes({
      ...size,
      pixels: enabled ? renderColorCorrection(adjusted, draft, full) : adjusted,
      mask: full,
    });
    equalScopes(await measureLayerColorScopes(target, { settings: draft, enabled }), expected);
  }
  equalBytes(read(canvas), original, 'unchanged original');
  const expected = calculateColorScopes({ ...size, pixels: renderColorCorrection(adjusted, draft, full), mask: full });
  equalScopes(
    await measureLayerColorScopes(
      {
        ...target,
        yieldControl() {
          draft.values.exposure = -3;
          preceding[0].recipe.values.exposure = 4;
          return Promise.resolve();
        },
      },
      { settings: draft, enabled: true },
    ),
    expected,
  );
  equalScopes(
    await measureLayerColorScopes(
      { source: canvas, preceding: [], assertCurrent: noop, yieldControl },
      { settings: draft, enabled: false },
    ),
    calculateColorScopes({ ...size, pixels: original }),
  );
  await rejects(
    measureLayerColorScopes(
      {
        source: canvas,
        preceding: [],
        assertCurrent: noop,
        yieldControl() {
          canvas.height = 1;
          return Promise.resolve();
        },
      },
      { settings: draft, enabled: false },
    ),
    'Correction target changed.',
  );
  return 5;
}
