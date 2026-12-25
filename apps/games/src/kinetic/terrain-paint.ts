import type { EditorState } from './state.ts';
import { getLevel } from '../shared/machine-levels.ts';
import { resolveTerrain } from '../shared/machine-terrain-resolve.ts';
import { rectPolygon, terrainPolygons } from '../shared/machine-terrain-geometry.ts';
import type { Polygon } from '../shared/machine-terrain-geometry.ts';
import type { TerrainPiece } from '../shared/machine-terrain-types.ts';
import { doorShift } from '../shared/machine-terrain-door-shift.ts';
import { hatchPolygons, terrainPalette } from './terrain-paint-style.ts';
import { standingWall } from '../shared/machine-terrain-blocks.ts';
import { brokenWalls } from './run-marks.ts';
import { partName } from './part-name.ts';
import { terrainCopy } from './terrain-copy.ts';

type Painter = Pick<EditorState, 'g' | 'level' | 'scale' | 'signals'> & { phase?: EditorState['phase'] };
const SOCKET_RADIUS = 26;

function piecePolygons(s: Painter, piece: TerrainPiece): Polygon[] {
  const polys = terrainPolygons(piece);
  if (!piece.door) return polys;
  const { dx, dy } = doorShift(piece, s.signals.has(piece.door.signalFrom) ? 1 : 0);
  return polys.map((poly) => poly.map(([x, y]) => [x + dx, y + dy] as const));
}

// Draws zones, niches and walls under the parts. In 3D the walls are meshes,
// so only the flat marks stay on the canvas.
export function paintTerrain(s: Painter, accelerated: boolean) {
  const level = getLevel(s.level);
  if (!level) return;
  const terrain = resolveTerrain(level);
  if (!terrain.terrain.length && !terrain.zones.length) return;
  const look = terrainPalette();
  const g = s.g;
  const width = 2 / s.scale;
  g.save();
  g.font = 'bold 12px system-ui';
  g.textAlign = 'center';
  for (const zone of terrain.zones) {
    hatchPolygons(g, [rectPolygon(zone, zone.size)], look[zone.kind], width);
    if (zone.kind !== 'gate') continue;
    g.fillStyle = look.gate.line;
    g.fillText(String(zone.order ?? ''), zone.x, zone.y + 4);
  }
  for (const socket of terrain.sockets) {
    g.beginPath();
    g.setLineDash([4 / s.scale, 3 / s.scale]);
    g.arc(socket.x, socket.y, SOCKET_RADIUS, 0, Math.PI * 2);
    g.fillStyle = look.socket.fill;
    g.fill();
    g.strokeStyle = look.socket.line;
    g.lineWidth = socket.required ? width * 1.5 : width;
    g.stroke();
    g.setLineDash([]);
    g.fillStyle = look.socket.line;
    g.fillText(socket.accepts.map((kind) => partName(kind)).join(' / '), socket.x, socket.y - SOCKET_RADIUS - 6);
  }
  const broken = brokenWalls(s);
  const standing = terrain.terrain.flatMap((piece) => standingWall(piece, (id) => broken.has(id)));
  if (!accelerated)
    for (const piece of standing) hatchPolygons(g, piecePolygons(s, piece), look[piece.material], width);
  g.fillStyle = look.label.line;
  for (const piece of terrain.terrain.filter((item) => item.door)) g.fillText(terrainCopy().door, piece.x, piece.y);
  g.restore();
}
