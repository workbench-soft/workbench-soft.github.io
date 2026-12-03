import { h, render } from 'preact';
import { CampaignJump } from '../components/kinetic/CampaignJump.tsx';
import { nextMission } from './campaign-navigation.ts';
import { chooseLevel } from './actions.ts';
import { el } from './dom.ts';
import type { EditorState } from './state.ts';

const rendered = new WeakMap<EditorState, string>();

export function updateCampaignJump(s: EditorState) {
  const connected = s.connected && s.member?.role !== 'viewer';
  const key = s.level + ':' + connected;
  if (rendered.get(s) === key) return;
  render(
    h(CampaignJump, { level: s.level, connected, onChoose: (level) => chooseLevel(s, level) }),
    el('campaign-jump-panel'),
  );
  el<HTMLButtonElement>('next-level').disabled = !connected || nextMission(s.level) === s.level;
  rendered.set(s, key);
}
