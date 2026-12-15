import type { Quat } from '../../shared/machine-space.ts';
import type { V3 } from '../../shared/machine-tunnel-frame.ts';
import {
  isSpatialStroke,
  nodePoint,
  STROKE_MAX_NODES,
  type SpatialStroke,
  type StrokeNode,
} from '../../shared/spatial-stroke/stroke-types.ts';
import { draftLocalNodes, type StrokeDraftFrame } from './stroke-draft-frame.ts';

export type StrokePlane = 'xy' | 'xz' | 'yz';
export type StrokeDraft = Readonly<{
  profile: string;
  nodes: readonly StrokeNode[];
  plane: Readonly<{ axes: StrokePlane; anchor: V3 }>;
  frame?: StrokeDraftFrame;
}>;
export type StrokeDraftPlacement = { stroke: SpatialStroke; origin: V3; pose: Quat };

const finitePoint = ([x, y, z]: V3) => Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z);
const nodeAt = ([x, y, z]: V3, roll: number): StrokeNode => ({ x, y, z, roll });

/** The draft and its plane live in physics coordinates, independent of the camera. */
export function createStrokeDraft(profile: string, axes: StrokePlane, anchor: V3): StrokeDraft | undefined {
  if (!finitePoint(anchor)) return undefined;
  return { profile, nodes: [], plane: { axes, anchor: [...anchor] } };
}

export function switchStrokePlane(draft: StrokeDraft, axes: StrokePlane): StrokeDraft {
  const last = draft.nodes.at(-1);
  return { ...draft, plane: { axes, anchor: last ? nodePoint(last) : draft.plane.anchor } };
}

/** Invalid geometry can remain editable; only the node shape and count are guarded here. */
export function appendStrokeNode(draft: StrokeDraft, point: V3): StrokeDraft | undefined {
  if (!finitePoint(point) || draft.nodes.length >= STROKE_MAX_NODES) return undefined;
  const node = nodeAt(point, draft.nodes.at(-1)?.roll ?? 0);
  return { ...draft, nodes: [...draft.nodes, node] };
}

function replaceNode(draft: StrokeDraft, index: number, node: StrokeNode): StrokeDraft {
  return { ...draft, nodes: draft.nodes.map((previous, i) => (i === index ? node : previous)) };
}

export function moveStrokeNode(draft: StrokeDraft, index: number, point: V3): StrokeDraft | undefined {
  const node = draft.nodes[index];
  if (!node || !finitePoint(point)) return undefined;
  return replaceNode(draft, index, nodeAt(point, node.roll));
}

export function rollStrokeNode(draft: StrokeDraft, index: number, roll: number): StrokeDraft | undefined {
  const node = draft.nodes[index];
  if (!node || !Number.isFinite(roll)) return undefined;
  return replaceNode(draft, index, { ...node, roll });
}

export function removeLastStrokeNode(draft: StrokeDraft): StrokeDraft {
  return draft.nodes.length ? { ...draft, nodes: draft.nodes.slice(0, -1) } : draft;
}

/** Preserve the local frame of an existing stroke; new drafts use the world axes. */
export function strokeDraftPlacement(draft: StrokeDraft): StrokeDraftPlacement | undefined {
  const first = draft.nodes[0];
  if (!first) return undefined;
  const origin = nodePoint(first);
  const stroke: SpatialStroke = {
    version: 1,
    profile: draft.profile,
    nodes: draftLocalNodes(draft, origin),
  };
  if (!isSpatialStroke(stroke)) return undefined;
  return { stroke, origin, pose: draft.frame ? [...draft.frame.pose] : [0, 0, 0, 1] };
}
