import { h, render } from 'preact';
import { MissionSelector } from '../components/kinetic/MissionSelector.tsx';
import { chooseLevel } from './actions.ts';
import { el } from './dom.ts';
import type { EditorState } from './state.ts';
import { runBlocked } from './run-control-state.ts';
import { policyPermits } from './room-policy-state.ts';

const rendered = new WeakMap<EditorState, string>();

export function updateMissionSelector(s: EditorState) {
  const connected = s.connected && s.member?.role !== 'viewer' && !runBlocked(s) && policyPermits(s, 'mission');
  const key = s.level + ':' + connected;
  if (rendered.get(s) === key) return;
  render(
    h(MissionSelector, { level: s.level, connected, onChoose: (level) => chooseLevel(s, level) }),
    el('mission-selector'),
  );
  rendered.set(s, key);
}
