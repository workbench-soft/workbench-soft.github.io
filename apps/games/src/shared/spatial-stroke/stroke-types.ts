import type { V3 } from '../machine-tunnel-frame.ts';

export const STROKE_MAX_NODES = 64;
export const STROKE_MAX_SEGMENTS = 2048;
export const STROKE_SAGITTA = 0.25;
export const STROKE_EPSILON = 1e-7;
// Local offsets may be larger than the world radius after changing the part's origin.
const LOCAL_LIMIT = 32768;

export type StrokeNode = Readonly<{ x: number; y: number; z: number; roll: number }>;
export type SpatialStroke = Readonly<{ version: 1; profile: string; nodes: readonly StrokeNode[] }>;
export type PathSample = Readonly<{ point: V3; tangent: V3; distance: number }>;
export type StrokePath = {
  samples: PathSample[];
  nodeDistances: number[];
  length: number;
  materialLength: number;
};
export type StrokeError = {
  ok: false;
  reason: 'invalid' | 'zero-link' | 'reverse' | 'short-link' | 'segments';
  index?: number;
};

export const nodePoint = ({ x, y, z }: StrokeNode): V3 => [x, y, z];

const localCoordinate = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && Math.abs(value) <= LOCAL_LIMIT;

function isStrokeNode(value: unknown): value is StrokeNode {
  if (!value || typeof value !== 'object') return false;
  const { x, y, z, roll } = value as Partial<StrokeNode>;
  return localCoordinate(x) && localCoordinate(y) && localCoordinate(z) && Number.isFinite(roll);
}

/** Shape only. The level must still authorize the profile and transformed volume. */
export function isSpatialStroke(value: unknown): value is SpatialStroke {
  if (!value || typeof value !== 'object') return false;
  const { version, profile, nodes } = value as Partial<SpatialStroke>;
  if (version !== 1 || typeof profile !== 'string' || !/^[a-zA-Z0-9-]{1,48}$/.test(profile)) return false;
  if (!Array.isArray(nodes) || nodes.length < 2 || nodes.length > STROKE_MAX_NODES) return false;
  for (const node of nodes) if (!isStrokeNode(node)) return false;
  const first = nodes[0];
  return first.x === 0 && first.y === 0 && first.z === 0;
}
