import { add, length, scale, sub, type V3 } from '../machine-tunnel-frame.ts';
import { arcSample, cornerOf, type Corner } from './stroke-corners.ts';
import {
  isSpatialStroke,
  nodePoint,
  STROKE_EPSILON,
  STROKE_MAX_SEGMENTS,
  type PathSample,
  type StrokeError,
  type StrokePath,
} from './stroke-types.ts';

type Edge = { size: number; direction: V3 };
type Result = { ok: true; path: StrokePath } | StrokeError;

function edgesOf(points: readonly V3[]): Edge[] | undefined {
  const edges: Edge[] = [];
  for (let i = 1; i < points.length; i++) {
    const delta = sub(points[i], points[i - 1]);
    const size = length(delta);
    if (size <= STROKE_EPSILON) return undefined;
    edges.push({ size, direction: scale(delta, 1 / size) });
  }
  return edges;
}

function samplePath(points: readonly V3[], edges: Edge[], corners: (Corner | undefined)[], radius: number): StrokePath {
  const samples: PathSample[] = [{ point: points[0], tangent: edges[0].direction, distance: 0 }];
  const nodeDistances = [0];
  let distance = 0;
  for (let i = 0; i < edges.length; i++) {
    const edge = edges[i];
    const next = corners[i + 1];
    const straight = Math.max(0, edge.size - (corners[i]?.trim ?? 0) - (next?.trim ?? 0));
    const start = add(points[i + 1], scale(edge.direction, -(next?.trim ?? 0)));
    distance += straight;
    if (straight > STROKE_EPSILON) samples.push({ point: start, tangent: edge.direction, distance });
    const arcLength = radius * (next?.angle ?? 0);
    nodeDistances.push(distance + arcLength / 2);
    if (next) {
      for (let j = 1; j <= next.steps; j++) samples.push(arcSample(start, edge.direction, next, radius, distance, j));
    }
    distance += arcLength;
  }
  return { samples, nodeDistances, length: distance, materialLength: Math.ceil(distance * 16) / 16 };
}

/** Compile in local coordinates; both consumers use the same circular fillets and exact material length. */
export function compileStrokePath(value: unknown, outerWidth: number): Result {
  if (!isSpatialStroke(value) || !Number.isFinite(outerWidth) || outerWidth <= STROKE_EPSILON || outerWidth > 32768)
    return { ok: false, reason: 'invalid' };
  const points = value.nodes.map(nodePoint);
  const edges = edgesOf(points);
  if (!edges) return { ok: false, reason: 'zero-link' };
  const radius = 2 * outerWidth;
  const corners: (Corner | undefined)[] = [undefined];
  let segments = edges.length;
  for (let i = 1; i < edges.length; i++) {
    const corner = cornerOf(edges[i - 1].direction, edges[i].direction, radius);
    if (!corner) return { ok: false, reason: 'reverse', index: i };
    corners.push(corner);
    segments += corner.steps;
    if (segments > STROKE_MAX_SEGMENTS) return { ok: false, reason: 'segments', index: i };
  }
  for (const [i, edge] of edges.entries()) {
    if ((corners[i]?.trim ?? 0) + (corners[i + 1]?.trim ?? 0) > edge.size + STROKE_EPSILON)
      return { ok: false, reason: 'short-link', index: i };
  }
  return { ok: true, path: samplePath(points, edges, corners, radius) };
}
