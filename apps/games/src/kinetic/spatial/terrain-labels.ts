import type { Camera } from 'three';
import { getLevel } from '../../shared/machine-levels.ts';
import { resolveTerrain } from '../../shared/machine-terrain-resolve.ts';
import { partName } from '../part-name.ts';
import type { EditorState } from '../state.ts';
import { terrainPalette } from '../terrain-paint-style.ts';
import { toScreen } from './overlay-2d.ts';
import type { Vec3 } from './types.ts';

/** Pixels between the middle of a niche and its name, clear of the outline at the usual zoom. */
const NICHE_GAP = 34;

/** Gate numbers and niche names of a spatial mission, facing the screen like the 2D view shows them. */
export function paintSpatialTerrainLabels(s: Pick<EditorState, 'g' | 'level' | 'width' | 'height'>, camera: Camera) {
  const level = getLevel(s.level);
  if (!level) return;
  const { zones, sockets } = resolveTerrain(level);
  const { gate, socket: niche } = terrainPalette();
  const g = s.g;
  const label = (text: string, at: Vec3, color: string, lift: number) => {
    const p = toScreen(camera, at, s.width, s.height);
    if (!text || !p.visible || p.x < 0 || p.x > s.width || p.y < 0 || p.y > s.height) return;
    g.strokeText(text, p.x, p.y - lift);
    g.fillStyle = color;
    g.fillText(text, p.x, p.y - lift);
  };
  g.save();
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  g.lineWidth = 3;
  // Forced colours put the text on the system background.
  g.strokeStyle = gate.fill === 'canvas' ? gate.fill : '#0c1420';
  g.font = 'bold 16px system-ui';
  for (const zone of zones)
    if (zone.kind === 'gate') label(String(zone.order ?? ''), [zone.x, zone.y, zone.z ?? 0], gate.line, 0);
  g.font = 'bold 12px system-ui';
  for (const { accepts, x, y, z } of sockets)
    label(accepts.map((kind) => partName(kind)).join(' / '), [x, y, z ?? 0], niche.line, NICHE_GAP);
  g.restore();
}
