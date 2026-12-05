import { transformGeometry } from './transform-geometry.js';
import { shouldStartTransform } from './transform-lifecycle.js';
import { planRasterTransform } from './transform-region.js';
import { drawRasterTransform } from './raster-transform.js';
import { transformText } from './layer-transform.js';
import type {
  LayerTransformGesture,
  TransformSnapshot,
  TransformText,
  TransformPoint,
  TransformUpdatePorts,
} from './transform-update-types.js';

export function updateLayerTransform<S extends TransformSnapshot<T>, T extends TransformText = TransformText>(
  g: LayerTransformGesture<S>,
  p: TransformPoint,
  preserve: boolean,
  bypass: boolean,
  ports: TransformUpdatePorts<S, T>,
) {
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
  const plan = planRasterTransform(g.rasterSource, g.matrix, matrix, ports.width, ports.height);
  const { region } = plan;
  g.matrix = matrix;
  g.angle = angle;
  g.changed = changed;
  const originalText = g.documentBefore.layers.find((l) => l.id === ports.activeId())?.text;
  if (originalText) {
    ports.replaceText(transformText(originalText, ...matrix));
  } else {
    drawRasterTransform(ports.context(), g.rasterSource.canvas, plan.matrix, region, g.rasterSource.bounds);
    ports.rasterTransforms.remember(ports.activeCanvas(), g.rasterSource, matrix);
  }
  g.bounds = bounds;
  ports.renderDocument(originalText ? null : region);
  ports.refreshFrame();
}
