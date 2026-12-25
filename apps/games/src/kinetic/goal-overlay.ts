import { PARTS, type Part } from '../shared/machine.ts';
import type { Goal } from '../shared/machine-level-types.ts';
import { sceneBounds } from './viewport-fit.ts';
import type { EditorState } from './state.ts';
import { getLevel } from '../shared/machine-levels.ts';
import { canvasLabelCopy } from './canvas-label-copy.ts';
import { genreGoalLabel } from './genre-goal-copy.ts';
import { terrainCopy } from './terrain-copy.ts';

const startMarker = (part: { id: string }) => part.id.startsWith('challenge-ball');

/** Identical localized objective captions in the planar and spatial renderers. */
export function goalCaption(goal: Goal, complete: boolean, locale?: string) {
  const t = canvasLabelCopy(locale);
  if (complete) return t.complete;
  return (
    genreGoalLabel(goal, locale) ??
    (goal.kind === 'topple'
      ? t.topple
      : goal.kind === 'spin'
        ? t.drive
        : goal.kind === 'stop'
          ? t.stop
          : goal.kind === 'hole'
            ? terrainCopy(locale).sink
            : t.receiver)
  );
}

/** A tall target part, such as the 80 px wheel, must not cover its own caption. */
export function goalCaptionLift(goal: Pick<Goal, 'id'>, parts: readonly Part[]) {
  const target = parts.find((part) => part.id === goal.id);
  return Math.max(36, target ? PARTS[target.kind].h / 2 + 16 : 0);
}

export function paintGoals(s: Pick<EditorState, 'g' | 'level' | 'won' | 'goalProgress'>) {
  const mission = getLevel(s.level);
  const t = canvasLabelCopy();
  if (mission?.inventory) {
    s.g.fillStyle = '#ffdc9b';
    s.g.font = 'bold 12px system-ui';
    for (const source of mission.parts.filter(startMarker)) {
      s.g.fillText(t.start, source.x - 30, source.y - 35);
    }
  }
  for (const [i, goal] of (mission?.goals ?? []).entries()) {
    s.g.save();
    const complete = s.won || s.goalProgress.includes(i);
    s.g.strokeStyle = complete ? '#e8ffbc' : '#a9f3ba';
    s.g.fillStyle = complete ? '#e8ffbc55' : '#a9f3ba22';
    s.g.lineWidth = 2;
    s.g.setLineDash([5, 4]);
    s.g.beginPath();
    s.g.roundRect(goal.x - 46, goal.y - 29, 92, 58, 10);
    s.g.fill();
    s.g.stroke();
    s.g.setLineDash([]);
    s.g.font = '11px system-ui';
    s.g.fillStyle = '#a9f3ba';
    s.g.fillText(goalCaption(goal, complete), goal.x - 30, goal.y - goalCaptionLift(goal, mission!.parts));
    s.g.restore();
  }
}

// Canvas goals have no DOM rectangles. Use the same envelope as the camera fit.
export function goalScreenBounds(s: EditorState) {
  const mission = getLevel(s.level);
  if (!mission) return [];
  const starts = mission.inventory ? mission.parts.filter(startMarker) : [];
  return [...starts, ...mission.goals].map((goal) => {
    const bounds = sceneBounds([], [goal], s.orbit ? s : undefined);
    return {
      left: s.ox + bounds.left * s.scale,
      right: s.ox + bounds.right * s.scale,
      top: s.oy + bounds.top * s.scale,
      bottom: s.oy + bounds.bottom * s.scale,
    };
  });
}
