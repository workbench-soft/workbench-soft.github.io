import { WORLD } from '../shared/machine.ts';
import { getLevel } from '../shared/machine-levels.ts';
import type { EditorState } from './state.ts';
import { offscreenCounts, type Offscreen } from './offscreen-model.ts';
import { offscreenCopy } from './offscreen-copy.ts';
import { setOffscreen } from './offscreen-state.ts';
import { updateToolbar } from './toolbar-ui.ts';

type Side = 'left' | 'right' | 'top' | 'bottom';
const arrows: Record<Side, string> = { left: '◀', right: '▶', top: '▲', bottom: '▼' };

// World space: the build area edge that the server refuses to cross.
export function paintWorldLimit(s: Pick<EditorState, 'g' | 'scale'>) {
  s.g.save();
  s.g.strokeStyle = '#ffdc9b';
  s.g.lineWidth = 2 / s.scale;
  s.g.setLineDash([10 / s.scale, 6 / s.scale]);
  s.g.strokeRect(-WORLD, -WORLD, 2 * WORLD, 2 * WORLD);
  s.g.setLineDash([]);
  s.g.fillStyle = '#ffdc9b';
  s.g.font = `${12 / s.scale}px system-ui`;
  s.g.fillText(offscreenCopy().limit, -WORLD + 8 / s.scale, -WORLD - 8 / s.scale);
  s.g.restore();
}

function pill(s: EditorState, side: Side, count: number) {
  const text = `${arrows[side]} ${count}`;
  s.g.font = 'bold 12px system-ui';
  const w = s.g.measureText(text).width + 14;
  const h = 22;
  const middleY = Math.min(Math.max(s.height / 2, 70), s.height - 110);
  const x = side === 'left' ? 6 : side === 'right' ? s.width - w - 6 : s.width / 2 - w / 2;
  const y = side === 'top' ? 64 : side === 'bottom' ? s.height - 110 : middleY - h / 2;
  s.g.fillStyle = '#192b3de6';
  s.g.strokeStyle = '#a9f3ba';
  s.g.lineWidth = 1;
  s.g.beginPath();
  s.g.roundRect(x, Math.max(0, y), w, h, 11);
  s.g.fill();
  s.g.stroke();
  s.g.fillStyle = '#f5f8fb';
  s.g.fillText(text, x + 7, Math.max(0, y) + 15);
}

// Screen space: edge markers with counts so distant parts and goals are never silently lost.
export function paintOffscreen(s: EditorState): Offscreen {
  const points = [...s.current.values(), ...(getLevel(s.level)?.goals ?? [])];
  const counts = offscreenCounts(points, s, s.orbit ? s : undefined);
  if (setOffscreen(s, counts)) updateToolbar(s);
  s.g.save();
  for (const side of ['left', 'right', 'top', 'bottom'] as const) if (counts[side]) pill(s, side, counts[side]);
  s.g.restore();
  return counts;
}
