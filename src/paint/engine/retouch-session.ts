import { applyHealingRasterDab } from './healing-raster-dab.js';
import { applyRetouchRasterDab } from './retouch-raster-dab.js';
import { applySpotHealingDab, spotHealingContext } from './spot-healing.js';
import { applySmoothingDab, smoothingHalo } from './retouch-smoothing.js';
import { applyExposureDab, type Tone } from './retouch-exposure.js';
import { createSmudgeStroke } from './smudge-stroke.js';
import { createRetouchStroke, type RetouchPoint, type RetouchSession } from './retouch-stroke.js';
import type { RetouchPatch } from './retouch-footprint.js';
import type { SmudgeMask, SmudgeRaster } from './smudge-dab.js';

type Gesture = {
  kind: string;
  width: number;
  feather: number;
  strength: number;
  before?: HTMLCanvasElement;
  offset?: RetouchPoint;
};

export function createRetouchSession<P extends RetouchPatch>(
  g: Gesture,
  start: RetouchPoint,
  ctx: SmudgeRaster<P>,
  mask?: SmudgeMask,
  tone = 'all',
): RetouchSession {
  const brush = (point: RetouchPoint) => ({
    x: point.x,
    y: point.y,
    size: g.width,
    feather: g.feather,
    strength: g.strength,
  });
  if (g.kind === 'smudge') return createSmudgeStroke(ctx, start, brush(start), mask);
  if (g.kind === 'healing') {
    const source = g.before?.getContext('2d', { willReadFrequently: true });
    if (!source || !g.offset) throw new Error('Choose a healing source before drawing.');
    return createRetouchStroke(start, g.width, (point) =>
      applyHealingRasterDab(ctx, source, brush(point), g.offset!, mask),
    );
  }
  if (g.kind === 'spotHealing')
    return createRetouchStroke(start, g.width, (point) =>
      applyRetouchRasterDab(ctx, brush(point), spotHealingContext(g.width), applySpotHealingDab, mask),
    );
  if (g.kind === 'smoothing')
    return createRetouchStroke(start, g.width, (point) =>
      applyRetouchRasterDab(ctx, brush(point), smoothingHalo(g.width), applySmoothingDab, mask),
    );
  if (g.kind === 'dodge' || g.kind === 'burn')
    return createRetouchStroke(
      start,
      g.width,
      (point, share) =>
        applyRetouchRasterDab(
          ctx,
          { ...brush(point), ev: share * g.strength * (g.kind === 'dodge' ? 0.6 : -0.6), tone: tone as Tone },
          0,
          applyExposureDab,
          mask,
        ),
      true,
    );
  throw new Error('Unknown Paint retouch tool: ' + g.kind);
}
