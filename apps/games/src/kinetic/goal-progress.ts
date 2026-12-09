import { h, render } from 'preact';
import type { EditorState } from './state.ts';
import { getLevel } from '../shared/machine-levels.ts';
import { MissionObjective } from '../components/kinetic/MissionObjective.tsx';
import { saveCampaignCheckpoint, openCampaignCheckpoints } from './campaign-checkpoint.ts';
import { simulationAction } from './transport-ui.ts';
import { el } from './dom.ts';
import { skipCurrentMission } from './skip-action.ts';

const rendered = new WeakMap<EditorState, string>();

export function updateGoalProgress(s: EditorState, progress: number[] = []) {
  const mission = getLevel(s.level);
  const goals = mission?.goals ?? [];
  const completed = new Set(progress);
  s.goalProgress = goals.flatMap((_, i) => (s.won || completed.has(i) ? [i] : []));
  const canReplay = s.connected && s.member?.role !== 'viewer';
  const key = JSON.stringify([s.level, s.won, s.goalProgress, canReplay]);
  if (rendered.get(s) === key) return;
  render(
    h(MissionObjective, {
      level: s.level,
      mission,
      progress: s.goalProgress,
      won: s.won,
      canReplay,
      onReplay: () => simulationAction(s, 'play'),
      onCheckpoint: () => saveCampaignCheckpoint(s),
      onOpenCheckpoints: openCampaignCheckpoints,
      onSkip: () => skipCurrentMission(s),
    }),
    el('objective-panel'),
  );
  rendered.set(s, key);
}
