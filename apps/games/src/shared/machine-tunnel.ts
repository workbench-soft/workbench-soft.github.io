import type { Socket, TerrainPiece, TunnelNiche, TunnelPreset, Zone } from './machine-terrain-types.ts';
import { segmentBox, segmentPoint, tunnelSegments } from './machine-tunnel-segments.ts';
import { subtractSpans, wallSpans } from './machine-tunnel-joints.ts';
import type { Segment } from './machine-tunnel-segments.ts';

export const NICHE_WIDTH = 56;
export type CompiledTunnel = { terrain: TerrainPiece[]; sockets: Socket[]; zones: Zone[] };
type Side = 'left' | 'right';

const sideSign = (side: Side) => (side === 'left' ? 1 : -1);

function nicheGaps(tunnel: TunnelPreset, segment: Segment, side: Side) {
  return (tunnel.niches ?? [])
    .filter((n) => n.side === side && n.at >= segment.start && (n.at < segment.start + segment.length || segment.last))
    .map((n) => {
      const along = n.at - segment.start;
      const half = (n.width ?? NICHE_WIDTH) / 2;
      return [along - half, along + half] as const;
    });
}

function nichePieces(tunnel: TunnelPreset, segment: Segment, niche: TunnelNiche, index: number) {
  const sign = sideSign(niche.side as Side);
  const along = niche.at - segment.start;
  const half = (niche.width ?? NICHE_WIDTH) / 2;
  const { wall } = tunnel;
  const edge = tunnel.inner.h / 2;
  const id = `${tunnel.id}-niche-${index}`;
  const material = { material: tunnel.material ?? 'stone', ...(segment.z ? { z: segment.z } : {}) };
  const back = segmentBox(
    segment,
    `${id}-back`,
    [along - half - wall, along + half + wall],
    sign * (edge + niche.depth + wall / 2),
    wall,
    material,
  );
  const caps = [-1, 1].map((end) => {
    const centre = segmentPoint(segment, along + end * (half + wall / 2), sign * (edge + (niche.depth + wall) / 2));
    return { ...back, id: `${id}-cap-${end < 0 ? 'a' : 'b'}`, ...centre, size: { w: wall, h: niche.depth + wall } };
  });
  const seat = segmentPoint(segment, along, sign * (edge + niche.depth / 2));
  const socket: Socket = {
    id,
    ...seat,
    ...(segment.z ? { z: segment.z } : {}),
    a: segment.angle + (niche.a ?? 0),
    accepts: niche.accepts,
    ...(niche.required ? { required: true } : {}),
  };
  return { terrain: [back, ...caps], socket };
}

// Lays a tunnel preset out as walls, one socket per niche and a noBuild zone
// over the clear inside. Planar tunnels get the two walls beside the path;
// spatial ones also get the camera face (unless open) and the far face.
export function compileTunnel(tunnel: TunnelPreset, spatial = false): CompiledTunnel {
  const out: CompiledTunnel = { terrain: [], sockets: [], zones: [] };
  const { wall, inner } = tunnel;
  const depth = spatial ? { d: inner.w + 2 * wall } : {};
  const segments = tunnelSegments(tunnel);
  for (const segment of segments) {
    const spans = wallSpans(segments, segment, inner.h / 2, wall);
    const span = spans.span;
    const z = segment.z ? { z: segment.z } : {};
    for (const side of ['left', 'right'] as const) {
      const pieces = subtractSpans(spans[side], nicheGaps(tunnel, segment, side));
      pieces.forEach((piece, k) => {
        const id = `${tunnel.id}-${side}-${segment.index}-${k}`;
        const box = segmentBox(segment, id, piece, sideSign(side) * (inner.h / 2 + wall / 2), wall, {
          material: tunnel.material ?? 'stone',
          ...z,
        });
        out.terrain.push({ ...box, size: { ...box.size, ...depth } });
      });
    }
    if (spatial)
      for (const face of tunnel.open === 'top' ? [-1] : [1, -1]) {
        const id = `${tunnel.id}-${face > 0 ? 'top' : 'bottom'}-${segment.index}`;
        const box = segmentBox(segment, id, span, 0, inner.h + 2 * wall, { material: tunnel.material ?? 'stone' });
        out.terrain.push({ ...box, z: segment.z + face * (inner.w / 2 + wall / 2), size: { ...box.size, d: wall } });
      }
    const open = [segment.first ? 0 : -inner.h / 2, segment.length + (segment.last ? 0 : inner.h / 2)] as const;
    const inside = segmentBox(segment, `${tunnel.id}-inside-${segment.index}`, open, 0, inner.h, z);
    out.zones.push({ id: inside.id, kind: 'noBuild', x: inside.x, y: inside.y, a: inside.a, ...z, size: inside.size });
  }
  (tunnel.niches ?? []).forEach((niche, index) => {
    if (niche.side !== 'left' && niche.side !== 'right') return;
    const segment = segments.find((s) => niche.at < s.start + s.length) ?? segments.at(-1)!;
    const { terrain, socket } = nichePieces(tunnel, segment, niche, index);
    out.terrain.push(...terrain);
    out.sockets.push(socket);
  });
  return out;
}
