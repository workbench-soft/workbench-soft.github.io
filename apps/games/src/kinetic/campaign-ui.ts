import { h, render } from 'preact';
import { CampaignProgress } from '../components/kinetic/ProgressMetrics.tsx';
import { recordCompletion } from './campaign-progress.ts';
import { browserStorage } from './library-preferences.ts';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';

const rendered = new WeakMap<EditorState, number | null>();

export function updateCampaign(s: EditorState) {
  const completed = recordCompletion(browserStorage(), s.level, s.won);
  if (rendered.has(s) && rendered.get(s) === completed) return;
  render(h(CampaignProgress, { completed }), el('campaign-progress-panel'));
  rendered.set(s, completed);
}
