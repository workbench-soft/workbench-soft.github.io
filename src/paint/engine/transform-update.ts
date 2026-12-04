import { transformGeometry } from './transform-geometry.js';
import { shouldStartTransform } from './transform-lifecycle.js';
import { planRasterTransform } from './transform-region.js';
import { drawRasterTransform } from './raster-transform.js';
import { transformText } from './layer-transform.js';
import type { DirtyRegion } from './dirty-region.js';
import type { AffineMatrix, createRasterTransformCache } from './raster-transform-source.js';

type Point = { x: number; y: number };
type Text = Point & { sx: number; sy: number; matrix?: readonly number[] | null };
type Snapshot = { layers: readonly { id: number; text?: Text | null }[] };
type Cache = ReturnType<typeof createRasterTransformCache<HTMLCanvasElement>>;
type Gesture = Parameters<typeof transformGeometry>[0] & {
  layerId: number;
  blocked?: boolean;
  documentBefore?: Snapshot;
  keyboard?: boolean;
  pendingSelection?: boolean;
  sourceCanvas: HTMLCanvasElement;
  sourceBounds?: DirtyRegion;
  rasterSource?: ReturnType<Cache['get']>;
  matrix?: AffineMatrix;
  angle?: number;
  changed?: boolean;
  bounds?: DirtyRegion;
};
type Ports = {
  activeId(): number;
  activeCanvas(): HTMLCanvasElement;
  context(): CanvasRenderingContext2D;
  zoom: number;
  width: number;
  height: number;
  snap(bounds: DirtyRegion, bypass: boolean): DirtyRegion;
  guides(): void;
  extract(): { before: Snapshot; item: { canvas: HTMLCanvasElement }; bounds: DirtyRegion } | null;
  prepareEdit(): Snapshot;
  rasterTransforms: Cache;
  replaceText(text: Text): void;
  renderDocument(region: DirtyRegion | null): void;
  refreshFrame(): void;
  say(message: string): void;
};

export function updateLayerTransform(g: Gesture, p: Point, preserve: boolean, bypass: boolean, ports: Ports) {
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
