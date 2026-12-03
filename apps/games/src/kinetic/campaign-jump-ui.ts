import { h, render } from 'preact';
import { CampaignJump } from '../components/kinetic/CampaignJump.tsx';
import { nextMission } from './campaign-navigation.ts';
import { chooseLevel } from './actions.ts';
import { el } from './dom.ts';
import type { EditorState } from './state.ts';

const rendered = new WeakMap<EditorState, string>();

export function updateCampaignJump(s: EditorState) {
  const key = s.level + ':' + s.connected;
  if (rendered.get(s) === key) return;
  render(
    h(CampaignJump, { level: s.level, connected: s.connected, onChoose: (level) => chooseLevel(s, level) }),
    el('campaign-jump-panel'),
  );
  el<HTMLButtonElement>('next-level').disabled = !s.connected || nextMission(s.level) === s.level;
  rendered.set(s, key);
}
