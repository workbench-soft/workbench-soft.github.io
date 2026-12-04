import { h, render } from 'preact';
import { PrecisePanel } from '../components/kinetic/PrecisePanel.tsx';
import { locked } from '../shared/machine-levels.ts';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';
import { parsePose, poseSnapshot, type PoseValues } from './precise-model.ts';
import { selectionCount } from './selection-state.ts';

const rendered = new WeakMap<EditorState, string>();

function apply(s: EditorState, key: string, values: PoseValues): string {
  const part = s.design.parts.find((p) => p.id === s.selected);
  if (!part || selectionCount(s) > 1 || locked(part.id) || !s.connected || s.running || s.member?.role === 'viewer')
    return 'Position cannot be edited right now.';
  if (poseSnapshot(part).key !== key) return 'Position changed. Review the latest values before applying.';
  const next = parsePose(part, values);
  if (!next) return 'Enter finite coordinates and an angle within the allowed range.';
  return s.send({ t: 'edit', base: part, part: next })
    ? 'Position change sent.'
    : 'Position change not sent. Try again.';
}

export function updatePreciseEdit(s: EditorState) {
  const part = s.design.parts.find((p) => p.id === s.selected);
  const pose = poseSnapshot(part);
  const enabled =
    !!part && selectionCount(s) <= 1 && !locked(part.id) && s.connected && !s.running && s.member?.role !== 'viewer';
  const key = JSON.stringify([pose.key, enabled]);
  if (rendered.get(s) === key) return;
  render(h(PrecisePanel, { pose, enabled, onApply: (base, values) => apply(s, base, values) }), el('precise-panel'));
  rendered.set(s, key);
}
