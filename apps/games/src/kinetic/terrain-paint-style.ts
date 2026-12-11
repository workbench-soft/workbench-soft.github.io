import type { TerrainMaterial, ZoneKind } from '../shared/machine-terrain-types.ts';
import type { Polygon } from '../shared/machine-terrain-geometry.ts';

// Each material and zone has its own line pattern, so they differ without
// colour too. In forced colours every stroke takes the system text colour.
type Look = { fill: string; line: string; angle: number; gap: number; cross?: boolean };
export type TerrainPalette = Record<TerrainMaterial | ZoneKind | 'socket' | 'label', Look>;

const LOOKS: TerrainPalette = {
  stone: { fill: '#5d6470', line: '#8d95a3', angle: Math.PI / 4, gap: 10, cross: true },
  brick: { fill: '#7c3f32', line: '#b8705d', angle: Math.PI / 6, gap: 8, cross: true },
  dirt: { fill: '#5a4630', line: '#8c7353', angle: -Math.PI / 6, gap: 4 },
  wood: { fill: '#7a5733', line: '#a88052', angle: 0, gap: 7 },
  metal: { fill: '#55707f', line: '#9fc2d4', angle: -Math.PI / 4, gap: 6 },
  rubber: { fill: '#3e3340', line: '#8a6f8f', angle: Math.PI / 2, gap: 5 },
  noBuild: { fill: '#ff6b6b14', line: '#ff8f8f', angle: Math.PI / 4, gap: 12, cross: true },
  buildOnly: { fill: '#a9f3ba10', line: '#a9f3ba', angle: 0, gap: 0 },
  hazard: { fill: '#ffd16633', line: '#ffd166', angle: -Math.PI / 4, gap: 9 },
  gate: { fill: '#9bd9ff14', line: '#9bd9ff', angle: 0, gap: 0 },
  socket: { fill: '#ffe1a522', line: '#ffe1a5', angle: 0, gap: 0 },
  label: { fill: '#e9f1ff', line: '#e9f1ff', angle: 0, gap: 0 },
};

export function terrainPalette(): TerrainPalette {
  if (typeof matchMedia !== 'function' || !matchMedia('(forced-colors: active)').matches) return LOOKS;
  const system = Object.entries(LOOKS).map(([key, look]) => [key, { ...look, fill: 'canvas', line: 'canvastext' }]);
  return Object.fromEntries(system) as TerrainPalette;
}

export function tracePolygon(g: CanvasRenderingContext2D, poly: Polygon) {
  g.moveTo(poly[0][0], poly[0][1]);
  for (const [x, y] of poly.slice(1)) g.lineTo(x, y);
  g.closePath();
}

// Fills the polygons, then draws the look's lines clipped to them.
export function hatchPolygons(g: CanvasRenderingContext2D, polys: readonly Polygon[], look: Look, width: number) {
  g.beginPath();
  for (const poly of polys) tracePolygon(g, poly);
  g.fillStyle = look.fill;
  g.fill();
  g.strokeStyle = look.line;
  g.lineWidth = width;
  g.stroke();
  if (!look.gap) return;
  const xs = polys.flatMap((poly) => poly.map(([x]) => x));
  const ys = polys.flatMap((poly) => poly.map(([, y]) => y));
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const reach = Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) / 2 + look.gap;
  g.save();
  g.clip();
  g.lineWidth = width / 2;
  g.beginPath();
  for (const angle of look.cross ? [look.angle, look.angle + Math.PI / 2] : [look.angle]) {
    const [ux, uy, nx, ny] = [Math.cos(angle), Math.sin(angle), -Math.sin(angle), Math.cos(angle)];
    for (let d = -reach; d <= reach; d += look.gap) {
      g.moveTo(cx + nx * d - ux * reach, cy + ny * d - uy * reach);
      g.lineTo(cx + nx * d + ux * reach, cy + ny * d + uy * reach);
    }
  }
  g.stroke();
  g.restore();
}
