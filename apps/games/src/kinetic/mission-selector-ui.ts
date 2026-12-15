import { SpaceBadge } from '../components/kinetic/SpaceBadge.tsx';
import { dimensionOf } from './mission-dimension.ts';
import { h, render } from 'preact';
import { MissionSelector } from '../components/kinetic/MissionSelector.tsx';
import { chooseLevel } from './actions.ts';
import { el } from './dom.ts';
import type { EditorState } from './state.ts';
import { runBlocked } from './run-control-state.ts';
import { policyPermits } from './room-policy-state.ts';
import { missionTitle } from './mission-level-text.ts';
import { menuCopy } from './menu-copy.ts';
import { readTutorialProgress } from './tutorial-browser-storage.ts';

const rendered = new WeakMap<EditorState, string>();

export function updateMissionSelector(s: EditorState) {
  if (document.body.classList.contains('kinetic-focused')) {
    const tutorial = readTutorialProgress();
    const t = menuCopy();
    const title = missionTitle(s.level) ?? (tutorial?.active && tutorial.room === s.room ? t.lessons : t.workshop);
    const dimension = dimensionOf(s.design);
    const key = dimension + ':' + title;
    if (rendered.get(s) !== key) {
      render(
        h(
          'span',
          { class: 'current-mission-label' },
          h(SpaceBadge, { dimension }),
          h('span', { id: 'current-mission', title }, title),
        ),
        el('mission-selector'),
      );
      rendered.set(s, key);
    }
    return;
  }
  const connected = s.connected && s.member?.role !== 'viewer' && !runBlocked(s) && policyPermits(s, 'mission');
  const key = s.level + ':' + connected + ':' + dimensionOf(s.design);
  if (rendered.get(s) === key) return;
  render(
    h(MissionSelector, {
      level: s.level,
      connected,
      space: s.design.space,
      onChoose: (level) => chooseLevel(s, level),
    }),
    el('mission-selector'),
  );
  rendered.set(s, key);
}
