import type { Level } from './machine-level-types.ts';
import type { TunnelPreset } from './machine-terrain-types.ts';

const sortedText = (values: unknown[]) => values.map((value) => JSON.stringify(value)).toSorted();

// Left or right turn at each bend: a mirrored pipe is a different route.
function turns(tunnel: TunnelPreset): string {
  let out = '';
  for (let i = 1; i < tunnel.path.length - 1; i++) {
    const [a, b, c] = [tunnel.path[i - 1], tunnel.path[i], tunnel.path[i + 1]];
    const cross = (b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x);
    out += cross > 0 ? 'R' : cross < 0 ? 'L' : 'S';
  }
  return out;
}

// W17 walls change the concept through what they allow, not where they sit:
// pipe turns, niche and slot kinds, zone kinds, doors and tray rules.
// Levels without W17 fields keep their earlier fingerprint.
export function terrainConcept(level: Level) {
  const { tunnels, zones, sockets, terrain, adjustable } = level;
  if (!tunnels?.length && !zones?.length && !sockets?.length && !terrain?.length && !adjustable?.length) return;
  return {
    tunnels: sortedText(
      (tunnels ?? []).map((tunnel) => ({
        turns: turns(tunnel),
        niches: sortedText((tunnel.niches ?? []).map((niche) => [...(niche.accepts ?? [])].toSorted())),
      })),
    ),
    zones: sortedText((zones ?? []).map((zone) => [zone.kind, zone.order ?? 0, [...(zone.accepts ?? [])].toSorted()])),
    sockets: sortedText((sockets ?? []).map((socket) => [[...(socket.accepts ?? [])].toSorted(), !!socket.required])),
    doors: (terrain ?? []).filter((piece) => piece.door).length,
    adjustable: sortedText((adjustable ?? []).map((rule) => rule.dof)),
    mustUseAll: !!level.mustUseAll,
    buildOnlyInZones: !!level.buildOnlyInZones,
  };
}
