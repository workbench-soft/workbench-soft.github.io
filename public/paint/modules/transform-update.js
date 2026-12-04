// Generated from src/paint/engine/transform-update.ts. Do not edit directly.
import { transformGeometry } from './transform-geometry.js';
import { shouldStartTransform } from './transform-lifecycle.js';
import { translationRegion } from './transform-region.js';
import { composeAffine } from './raster-transform-source.js';
import { drawRasterTransform } from './raster-transform.js';
import { transformText } from './layer-transform.js';
export function updateLayerTransform(g, p, preserve, bypass, ports) {
  if (g.layerId !== ports.activeId() || g.blocked) return;
  if (!shouldStartTransform(g, p, ports.zoom)) return;
  const next = transformGeometry(g, p, preserve, ports.width, ports.height, (bounds) =>
    ports.snap(bounds, preserve || bypass || Boolean(g.keyboard)),
  );
  ports.guides();
  if (!g.documentBefore && !next.changed) return;
  if (g.matrix?.every((value, i) => value === next.matrix[i])) return;
  if (!g.documentBefore) {
    if (g.pendingSelection) {
      let extracted;
      try {
        extracted = ports.extract();
      } catch (error) {
        g.blocked = true;
        ports.say('Could not repair the selected object: ' + (error instanceof Error ? error.message : String(error)));
        return;
      }
      if (!extracted) {
        g.blocked = true;
        ports.say('Could not separate the selected object.');
        return;
      }
      g.documentBefore = extracted.before;
      g.layerId = ports.activeId();
      g.sourceCanvas = extracted.item.canvas;
      g.sourceBounds = extracted.bounds;
      ports.prepareEdit();
    } else g.documentBefore = ports.prepareEdit();
  }
  const { matrix, bounds, angle, changed } = next;
  g.rasterSource ??= ports.rasterTransforms.get(g.sourceCanvas, g.sourceBounds || g.original);
  const prior = g.rasterSource.matrix;
  const translated = prior[0] === 1 && prior[1] === 0 && prior[2] === 0 && prior[3] === 1;
  const footprint = {
    ...g.rasterSource.bounds,
    x: g.rasterSource.bounds.x + prior[4],
    y: g.rasterSource.bounds.y + prior[5],
  };
  const region = translated ? translationRegion(footprint, g.matrix, matrix, ports.width, ports.height) : null;
  g.matrix = matrix;
  g.angle = angle;
  g.changed = changed;
  const originalText = g.documentBefore.layers.find((l) => l.id === ports.activeId())?.text;
  if (originalText) {
    ports.replaceText(transformText(originalText, ...matrix));
  } else {
    drawRasterTransform(
      ports.context(),
      g.rasterSource.canvas,
      composeAffine(matrix, prior),
      region,
      g.rasterSource.bounds,
    );
    ports.rasterTransforms.remember(ports.activeCanvas(), g.rasterSource, matrix);
  }
  g.bounds = bounds;
  ports.renderDocument(originalText ? null : region);
  ports.refreshFrame();
}
