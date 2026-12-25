// Generated from src/paint/engine/retouch-session.ts. Do not edit directly.
import { applyHealingRasterDab } from './healing-raster-dab.js';
import { applyRetouchRasterDab } from './retouch-raster-dab.js';
import { applySpotHealingDab, spotHealingContext } from './spot-healing.js';
import { applySmoothingDab, smoothingHalo } from './retouch-smoothing.js';
import { applyExposureDab } from './retouch-exposure.js';
import { createSmudgeStroke } from './smudge-stroke.js';
import { createRetouchStroke } from './retouch-stroke.js';
export function createRetouchSession(g, start, ctx, mask, tone = 'all') {
  const brush = (point) => ({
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
      applyHealingRasterDab(ctx, source, brush(point), g.offset, mask),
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
          { ...brush(point), ev: share * g.strength * (g.kind === 'dodge' ? 0.6 : -0.6), tone: tone },
          0,
          applyExposureDab,
          mask,
        ),
      true,
    );
  throw new Error('Unknown Paint retouch tool: ' + g.kind);
}
