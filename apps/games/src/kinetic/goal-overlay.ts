import type { EditorState } from './state.ts';
import { getLevel } from '../shared/machine-levels.ts';
import { canvasLabelCopy } from './canvas-label-copy.ts';
import { genreGoalLabel } from './genre-goal-copy.ts';
import { terrainCopy } from './terrain-copy.ts';

export function paintGoals(s: Pick<EditorState, 'g' | 'level' | 'won' | 'goalProgress'>) {
  const mission = getLevel(s.level);
  const t = canvasLabelCopy();
  if (mission?.inventory) {
    s.g.fillStyle = '#ffdc9b';
    s.g.font = 'bold 12px system-ui';
    for (const source of mission.parts.filter((p) => p.id.startsWith('challenge-ball'))) {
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
    s.g.fillText(
      complete
        ? t.complete
        : (genreGoalLabel(goal) ??
            (goal.kind === 'topple'
              ? t.topple
              : goal.kind === 'spin'
                ? t.drive
                : goal.kind === 'stop'
                  ? t.stop
                  : goal.kind === 'hole'
                    ? terrainCopy().sink
                    : t.receiver)),
      goal.x - 30,
      goal.y - 36,
    );
    s.g.restore();
  }
}
