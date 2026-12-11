import { PARTS, type Part } from '../shared/machine.ts';
import { winchMaximum } from '../shared/machine-winch-settings.ts';
import type { MachinePhase } from '../shared/machine-phase.ts';
import { ropeEnd } from '../shared/machine-rope-ends.ts';

export function paintRope(
  g: CanvasRenderingContext2D,
  a: Part,
  b: Part,
  length: number,
  scale: number,
  phase: MachinePhase,
) {
  const distance = Math.hypot(a.x - b.x, a.y - b.y);
  // Illustrative sag only: the physical solver constrains the endpoints, not a chain of rope segments.
  const winch = PARTS[a.kind].winch || PARTS[b.kind].winch;
  const maximum = winch && phase !== 'edit' ? winchMaximum(length, winch) : length;
  // A chain link is a straight, taut bar between two real beads.
  const chain = PARTS[a.kind].chainLink !== undefined;
  const sag = winch || chain ? 0 : Math.min(80, Math.sqrt(Math.max(0, length * length - distance * distance)) / 2);
  g.save();
  g.strokeStyle = distance > maximum + 1 ? '#f08787' : winch ? '#b5d7e6' : chain ? '#5d6b7c' : '#e5c38e';
  g.lineWidth = (chain ? 4 : 2) / scale;
  g.setLineDash(distance > maximum + 1 ? [5 / scale, 4 / scale] : []);
  g.beginPath();
  const from = ropeEnd(a, b);
  const to = ropeEnd(b, a);
  g.moveTo(from.x, from.y);
  g.quadraticCurveTo((from.x + to.x) / 2, (from.y + to.y) / 2 + sag, to.x, to.y);
  g.stroke();
  g.restore();
}
