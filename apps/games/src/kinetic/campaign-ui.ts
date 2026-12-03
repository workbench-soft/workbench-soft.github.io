import { h, render } from 'preact';
import { CampaignProgress } from '../components/kinetic/ProgressMetrics.tsx';
import { recordCompletion } from './campaign-progress.ts';
import { browserStorage } from './library-preferences.ts';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';

const rendered = new WeakMap<EditorState, string>();

export function updateCampaign(s: EditorState, roomCompleted?: number) {
  const completed = recordCompletion(browserStorage(), s.level, s.won && s.member?.role !== 'viewer');
  const shared = Number.isSafeInteger(roomCompleted) && roomCompleted! >= 0 ? roomCompleted : undefined;
  const key = JSON.stringify([completed, shared]);
  if (rendered.get(s) === key) return;
  render(h(CampaignProgress, { completed, shared }), el('campaign-progress-panel'));
  rendered.set(s, key);
}
