import type { EditorState } from './state.ts';
import { getLevel } from '../shared/machine-levels.ts';

export function paintGoals(s: Pick<EditorState, 'g' | 'level' | 'won' | 'goalProgress'>) {
  const mission = getLevel(s.level);
  if (mission?.inventory) {
    s.g.fillStyle = '#ffdc9b';
    s.g.font = 'bold 12px system-ui';
    for (const source of mission.parts.filter((p) => p.id.startsWith('challenge-ball'))) {
      s.g.fillText('A / START', source.x - 30, source.y - 35);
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
        ? 'COMPLETE'
        : goal.kind === 'topple'
          ? 'TOPPLE'
          : goal.kind === 'spin'
            ? 'DRIVE RECEIVER'
            : goal.kind === 'stop'
              ? 'STOP RECEIVER'
              : 'B / RECEIVER',
      goal.x - 30,
      goal.y - 36,
    );
    s.g.restore();
  }
}
