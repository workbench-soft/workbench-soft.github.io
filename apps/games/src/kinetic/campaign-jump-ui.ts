import { h, render } from 'preact';
import { policyPermits } from './room-policy-state.ts';
import { CampaignJump } from '../components/kinetic/CampaignJump.tsx';
import { updateVictory } from './victory-ui.ts';
import { chooseLevel } from './actions.ts';
import { el } from './dom.ts';
import type { EditorState } from './state.ts';
import { runBlocked } from './run-control-state.ts';
import { WorkshopMissionAuthoring } from '../components/kinetic/WorkshopMissionAuthoring.tsx';

const rendered = new WeakMap<EditorState, string>();

export function updateCampaignJump(s: EditorState) {
  updateVictory(s);
  if (document.body.classList.contains('kinetic-focused')) {
    const enabled = s.connected && s.member?.role !== 'viewer' && s.level === -1 && s.phase === 'edit';
    const key = 'focused:' + s.level + ':' + enabled;
    if (rendered.get(s) !== key) {
      render(
        s.level === -1
          ? h(WorkshopMissionAuthoring, { enabled, snapshot: () => structuredClone(s.design) })
          : null,
        el('campaign-jump-panel'),
      );
      rendered.set(s, key);
    }
    return;
  }
  const connected = s.connected && s.member?.role !== 'viewer' && !runBlocked(s) && policyPermits(s, 'mission');
  const key = s.level + ':' + connected;
  if (rendered.get(s) === key) return;
  render(
    h(CampaignJump, { level: s.level, connected, onChoose: (level) => chooseLevel(s, level) }),
    el('campaign-jump-panel'),
  );
  rendered.set(s, key);
}
