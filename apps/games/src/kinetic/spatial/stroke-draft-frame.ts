import { isQuat, normalQuat, type Quat } from '../../shared/machine-space.ts';
import { add, sub, turn, type V3 } from '../../shared/machine-tunnel-frame.ts';
import type { StrokePlacement } from '../../shared/spatial-stroke/stroke-placement-validation.ts';
import { isSpatialStroke, nodePoint, type StrokeNode } from '../../shared/spatial-stroke/stroke-types.ts';
import type { StrokeDraft, StrokePlane } from './stroke-draft.ts';

export type StrokeDraftFrame = Readonly<{
  pose: Readonly<Quat>;
  localNodes: readonly StrokeNode[];
  worldNodes: readonly StrokeNode[];
}>;

const finitePoint = (p: V3) => Array.isArray(p) && p.length === 3 && p.every(Number.isFinite);
const nodeAt = ([x, y, z]: V3, roll: number): StrokeNode => ({ x, y, z, roll });
const samePoint = (a: StrokeNode, b: StrokeNode) => a.x === b.x && a.y === b.y && a.z === b.z;

/** Reopen an existing placement without choosing a new profile orientation. */
export function openStrokeDraft(placement: StrokePlacement, axes: StrokePlane): StrokeDraft | undefined {
  const { stroke, origin, pose } = placement;
  if (!isSpatialStroke(stroke) || !finitePoint(origin) || !isQuat(pose) || Math.abs(Math.hypot(...pose) - 1) > 1e-6)
    return undefined;
  const rotation = normalQuat(pose);
  const localNodes = stroke.nodes.map((node) => nodeAt(nodePoint(node), node.roll));
  const nodes = localNodes.map((node, i) =>
    nodeAt(i === 0 ? origin : add(origin, turn(rotation, nodePoint(node))), node.roll),
  );
  if (nodes.some((node) => !finitePoint(nodePoint(node)))) return undefined;
  return {
    profile: stroke.profile,
    nodes,
    plane: { axes, anchor: nodePoint(nodes[nodes.length - 1]) },
    frame: { pose: [...pose], localNodes, worldNodes: nodes },
  };
}

/** Reuse exact local coordinates wherever an edit did not move a node or its origin. */
export function draftLocalNodes(draft: StrokeDraft, origin: V3): StrokeNode[] {
  const { frame, nodes } = draft;
  if (!frame) return nodes.map((node) => nodeAt(sub(nodePoint(node), origin), node.roll));
  const [x, y, z, w] = normalQuat([...frame.pose]);
  const inverse: Quat = [-x, -y, -z, w];
  const sameOrigin = samePoint(nodes[0], frame.worldNodes[0]);
  return nodes.map((node, i) => {
    const original = frame.worldNodes[i];
    if (sameOrigin && original && samePoint(node, original)) return { ...frame.localNodes[i], roll: node.roll };
    const point: V3 = i === 0 ? [0, 0, 0] : turn(inverse, sub(nodePoint(node), origin));
    return nodeAt(point, node.roll);
  });
}
