import type { Camera } from 'three';
import type { Goal } from '../../shared/machine-level-types.ts';
import { goalCaption } from '../goal-overlay.ts';
import { getLevel } from '../../shared/machine-levels.ts';
import type { EditorState } from '../state.ts';
import { toScreen } from './overlay-2d.ts';

type View = { width: number; height: number };

/** The actual spatial target, not its flattened planar coordinates. */
export function goalAnchor(camera: Camera, goal: Goal, { width, height }: View) {
  const p = toScreen(camera, [goal.x, goal.y, goal.z ?? 0], width, height);
  return p.visible && p.x >= 0 && p.x <= width && p.y >= 0 && p.y <= height ? p : null;
}

export function paintGoalMarker(
  g: CanvasRenderingContext2D,
  camera: Camera,
  view: View,
  goal: Goal,
  complete: boolean,
  locale?: string,
) {
  const anchor = goalAnchor(camera, goal, view);
  if (!anchor) return;
  const { x, y } = anchor;
  const radius = 12;
  const color = complete ? '#e8ffbc' : '#a9f3ba';
  g.save();
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.strokeStyle = '#0c1420';
  g.lineWidth = 5;
  g.beginPath();
  g.arc(x, y, radius, 0, Math.PI * 2);
  g.stroke();
  g.strokeStyle = color;
  g.lineWidth = 2;
  g.stroke();
  g.beginPath();
  if (complete) {
    g.moveTo(x - 5, y);
    g.lineTo(x - 1, y + 4);
    g.lineTo(x + 6, y - 5);
  } else {
    g.moveTo(x - 5, y);
    g.lineTo(x + 5, y);
    g.moveTo(x, y - 5);
    g.lineTo(x, y + 5);
  }
  g.strokeStyle = '#0c1420';
  g.lineWidth = 5;
  g.stroke();
  g.strokeStyle = color;
  g.lineWidth = 2;
  g.stroke();
  const maxWidth = Math.min(180, Math.max(1, view.width - 8));
  const labelX = Math.max(maxWidth / 2 + 4, Math.min(view.width - maxWidth / 2 - 4, x));
  const labelY = y < 32 ? y + 23 : y - 23;
  const label = goalCaption(goal, complete, locale);
  g.font = 'bold 12px system-ui';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineWidth = 3;
  g.strokeStyle = '#0c1420';
  g.fillStyle = color;
  g.strokeText(label, labelX, labelY, maxWidth);
  g.fillText(label, labelX, labelY, maxWidth);
  g.restore();
}

export function paintSpatialGoals(
  s: Pick<EditorState, 'g' | 'level' | 'width' | 'height' | 'goalProgress' | 'won'>,
  camera: Camera,
) {
  const goals = getLevel(s.level)?.goals ?? [];
  for (const [index, goal] of goals.entries())
    paintGoalMarker(s.g, camera, s, goal, s.won || s.goalProgress.includes(index));
}
