import { applyHealingRasterDab } from '../engine/healing-raster-dab.js';
import { applyRetouchRasterDab } from '../engine/retouch-raster-dab.js';
import { applySpotHealingDab, spotHealingContext } from '../engine/spot-healing.js';
import { applySmoothingDab } from '../engine/retouch-smoothing.js';
import { applyExposureDab } from '../engine/retouch-exposure.js';
import { createSmudgeStroke } from '../engine/smudge-stroke.js';
import {
  createRetouchStroke,
  isRetouchKind,
  type RetouchPoint,
  type RetouchSession,
} from '../engine/retouch-stroke.js';
import type { DrawingGesture } from './gesture-types.js';
import { input } from './state-input.js';
import { model } from './state-model.js';
import { surfaces } from './state-surfaces.js';

function createSession(g: DrawingGesture, start: RetouchPoint): RetouchSession {
  const mask = input.selected ? surfaces.mc : undefined;
  const brush = (point: RetouchPoint) => ({
    x: point.x,
    y: point.y,
    size: g.width,
    feather: g.feather,
    strength: g.strength,
  });
  if (g.kind === 'smudge') return createSmudgeStroke(model.ctx, start, brush(start), mask);
  if (g.kind === 'healing') {
    const source = g.before?.getContext('2d', { willReadFrequently: true });
    if (!source || !g.offset) throw new Error('Choose a healing source before drawing.');
    return createRetouchStroke(start, g.width, (point) =>
      applyHealingRasterDab(model.ctx, source, brush(point), g.offset!, mask),
    );
  }
  if (g.kind === 'spotHealing')
    return createRetouchStroke(start, g.width, (point) =>
      applyRetouchRasterDab(model.ctx, brush(point), spotHealingContext(g.width), applySpotHealingDab, mask),
    );
  if (g.kind === 'smoothing')
    return createRetouchStroke(start, g.width, (point) =>
      applyRetouchRasterDab(model.ctx, brush(point), 1, applySmoothingDab, mask),
    );
  if (g.kind === 'dodge' || g.kind === 'burn')
    return createRetouchStroke(start, g.width, (point) =>
      applyRetouchRasterDab(
        model.ctx,
        { ...brush(point), ev: g.strength * (g.kind === 'dodge' ? 0.6 : -0.6), tone: 'all' },
        0,
        applyExposureDab,
        mask,
      ),
    );
  throw new Error('Unknown Paint retouch tool: ' + g.kind);
}

export function applyRetouchStroke(g: DrawingGesture, from: RetouchPoint, to: RetouchPoint) {
  if (!isRetouchKind(g.kind)) return null;
  if (!g.retouch) {
    g.retouch = createSession(g, from);
    return g.retouch.initialRegion ?? null;
  }
  return g.retouch.move(to);
}
