import { isRetouchKind, type RetouchPoint } from '../engine/retouch-stroke.js';
import { createCorrectionLoader } from '../engine/color-correction-loader.js';
import type { DrawingGesture } from './gesture-types.js';
import { advancedValue } from './advanced-values.js';
import { input } from './state-input.js';
import { model } from './state-model.js';
import { surfaces } from './state-surfaces.js';
import { say } from './tool-settings.js';

type Runtime = typeof import('../engine/retouch-session.js');
let runtime: Runtime | undefined;
let pending = false;
let attempt = 0;
const loader = createCorrectionLoader<Runtime>(() => {
  const url = new URL('./modules/retouch-session.js', import.meta.url);
  if (attempt++) url.searchParams.set('retry', String(attempt));
  return import(url.href);
});

// Do not start a gesture or mutate history before the selected tool is ready.
export function prepareRetouchTool(kind: string) {
  if (!isRetouchKind(kind) || runtime) return true;
  if (pending) return false;
  pending = true;
  say('Loading retouch tools…');
  void loader.load().then(
    (loaded) => {
      runtime = loaded;
      pending = false;
      if (isRetouchKind(input.tool)) say('Retouch tools ready.');
    },
    () => {
      pending = false;
      if (isRetouchKind(input.tool)) say('Could not load retouch tools. Select a retouch tool to retry.');
    },
  );
  return false;
}

export function applyRetouchStroke(g: DrawingGesture, from: RetouchPoint, to: RetouchPoint) {
  if (!isRetouchKind(g.kind) || !runtime) return null;
  if (!g.retouch) {
    g.retouch = runtime.createRetouchSession(
      g,
      from,
      model.ctx,
      input.selected ? surfaces.mc : undefined,
      advancedValue('retouchTone'),
    );
    return g.retouch.initialRegion ?? null;
  }
  return g.retouch.move(to);
}
