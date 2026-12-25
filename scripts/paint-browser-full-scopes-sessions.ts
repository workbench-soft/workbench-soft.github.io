import {
  attachCompositionFullScopeSession,
  attachLayerFullScopeSession,
} from '../src/paint/engine/color-correction-scope-sessions.js';
import { calculateColorScopes } from '../src/paint/engine/color-correction-scopes.js';
import { renderColorCorrection } from '../src/paint/engine/color-correction-raster.js';
import { prepareCompositionCorrection } from '../src/paint/engine/color-correction-composition.js';
import type { ColorCorrectionPanelSession } from '../src/paint/ui/color-correction-panel-types.js';
import type { CorrectionStack } from '../src/paint/engine/color-correction-stack.js';
import {
  equalScopes,
  makeCanvas,
  noop,
  read,
  recipe,
  record,
  rejects,
  selection,
  size,
  source,
} from './paint-browser-full-scopes-fixture.js';

function panel(): ColorCorrectionPanelSession {
  return {
    target: 'Scope session fixture',
    index: 1,
    count: 3,
    mode: 'edit',
    forceDirty: false,
    preview: { width: 1, height: 1, pixels: Uint8ClampedArray.of(0, 0, 0, 255) },
    initial: recipe(0),
    apply: async () => {},
    remove: async () => {},
    reorder: async () => {},
    cancel: noop,
  };
}

export async function verifyFullScopeSessions(allowed = 0) {
  const canvas = source(19);
  const { mask, full } = selection();
  const records = [record('1', 0.25, true), record('2', -0.4, true, mask), record('3', 2, true)];
  const stack: CorrectionStack = { version: 3, records };
  const layer = { canvas, visible: true, opacity: 0.7, blend: 'source-over' as const, colorCorrection: stack };
  const view = { settings: recipe(0.15), enabled: true };
  const layerSession = attachLayerFullScopeSession(panel(), { layer, mask, index: 1, assertCurrent: noop });
  const capability = layerSession.fullScope!;
  if (capability.width !== size.width || capability.height !== size.height)
    throw new Error('Incorrect full scope size.');
  const preceding = renderColorCorrection(read(canvas), records[0].recipe);
  const expected = calculateColorScopes({
    ...size,
    pixels: renderColorCorrection(preceding, view.settings, full),
    mask: full,
  });
  equalScopes(await capability.measure(view, new AbortController().signal), expected);
  const first = capability.measure(view, new AbortController().signal);
  const rejected = rejects(first, 'Scope measurement retired.');
  equalScopes(await capability.measure(view, new AbortController().signal), expected);
  await rejected;
  const pending = capability.measure(view, new AbortController().signal);
  const retired = rejects(pending, 'Scope measurement retired.');
  await layerSession.apply(view.settings, true);
  await retired;
  await rejects(capability.measure(view, new AbortController().signal), 'Correction session closed.');

  const layers = [layer];
  const compositionPreceding: CorrectionStack = { version: 3, records: [record('4', -0.25, true)] };
  const staged = await prepareCompositionCorrection(layers, size, compositionPreceding, makeCanvas, noop);
  const reference = calculateColorScopes({ ...size, pixels: renderColorCorrection(read(staged), view.settings) });
  staged.width = staged.height = 0;
  let current = true;
  const target = {
    before: { ...size, layers },
    preceding: compositionPreceding,
    assertCurrent() {
      if (!current) throw new Error('Correction target changed.');
    },
  };
  const composition = attachCompositionFullScopeSession(panel(), target, makeCanvas);
  const measurement = composition.fullScope!;
  equalScopes(await measurement.measure(view, new AbortController().signal), reference, allowed);
  const obsolete = measurement.measure(view, new AbortController().signal);
  current = false;
  await rejects(obsolete, 'Correction target changed.');
  current = true;
  const aborted = new AbortController();
  const work = measurement.measure(view, aborted.signal);
  aborted.abort(new Error('Cancelled by caller.'));
  await rejects(work, 'Cancelled by caller.');
  const closing = measurement.measure(view, new AbortController().signal);
  composition.cancel();
  await rejects(closing, 'Scope measurement retired.');
  return 8;
}
