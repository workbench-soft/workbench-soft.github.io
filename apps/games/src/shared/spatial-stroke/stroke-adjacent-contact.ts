import { cross, dot, length, scale, sub, unit, type V3 } from '../machine-tunnel-frame.ts';
import type { Triangle } from './stroke-triangle-contact.ts';

type IndexedFace = { triangle: Triangle; vertices: readonly [number, number, number] };
type Wedge = { edges: readonly [V3, V3]; normal: V3 };
// Dimensionless numerical tolerance, not the placement clearance in pixels.
const ANGULAR_EPSILON = 1e-12;
const vertex = (face: IndexedFace, index: number) => face.triangle[face.vertices.indexOf(index)];

function edgeNormal(face: IndexedFace, start: number, end: number): V3 {
  const origin = vertex(face, start);
  const third = face.vertices.find((index) => index !== start && index !== end)!;
  return unit(cross(sub(vertex(face, end), origin), sub(vertex(face, third), origin)));
}

/** Noncoplanar triangles sharing an edge meet only on that edge. */
function foldedEdge(a: IndexedFace, b: IndexedFace, start: number, end: number): boolean {
  const na = edgeNormal(a, start, end);
  const nb = edgeNormal(b, start, end);
  // In a common plane, both third vertices must lie on opposite sides of the edge.
  return length(cross(na, nb)) <= ANGULAR_EPSILON && dot(na, nb) > 0;
}

function wedgeAt(face: IndexedFace, index: number): Wedge {
  const origin = vertex(face, index);
  const others = face.vertices.filter((id) => id !== index);
  const a = sub(vertex(face, others[0]), origin);
  const b = sub(vertex(face, others[1]), origin);
  return { edges: [unit(a), unit(b)], normal: unit(cross(a, b)) };
}

/** Direction belongs to the closed angular sector between two triangle edges. */
function contains({ edges: [a, b], normal }: Wedge, direction: V3): boolean {
  return dot(cross(a, direction), normal) >= -ANGULAR_EPSILON && dot(cross(direction, b), normal) >= -ANGULAR_EPSILON;
}

function foldedVertex(a: IndexedFace, b: IndexedFace, index: number): boolean {
  const wa = wedgeAt(a, index);
  const wb = wedgeAt(b, index);
  const axis = cross(wa.normal, wb.normal);
  const norm = length(axis);
  if (norm <= ANGULAR_EPSILON) {
    // Coplanar convex sectors overlap iff one contains an edge of the other.
    return wa.edges.some((edge) => contains(wb, edge)) || wb.edges.some((edge) => contains(wa, edge));
  }
  // Both planes contain the shared vertex. Any other common point is on their intersection line.
  const forward = scale(axis, 1 / norm);
  const backward = scale(forward, -1);
  return (contains(wa, forward) && contains(wb, forward)) || (contains(wa, backward) && contains(wb, backward));
}

/** Exclude only the permitted shared topology before the ordinary triangle contact query. */
export function selfContactPair(a: IndexedFace, b: IndexedFace): boolean {
  if (a === b) return false;
  const shared = a.vertices.filter((index) => b.vertices.includes(index));
  if (shared.length === 2) return foldedEdge(a, b, shared[0], shared[1]);
  if (shared.length === 1) return foldedVertex(a, b, shared[0]);
  return true; // Disjoint indices or duplicate faces.
}
