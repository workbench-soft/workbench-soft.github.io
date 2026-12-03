import { h, render } from 'preact';
import { CampaignProgress } from '../components/kinetic/ProgressMetrics.tsx';
import { recordCompletion } from './campaign-progress.ts';
import { browserStorage } from './library-preferences.ts';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';
import { openPersonalProgress } from './personal-progress-storage.ts';
import { isCampaignMission } from '../shared/machine-campaign-ledger.ts';

type Progress = {
  completed: number | null;
  shared?: number;
  last?: string;
  rendered?: string;
  queue: Promise<void>;
};
const states = new WeakMap<EditorState, Progress>();

function show(progress: Progress) {
  const { completed, shared } = progress;
  const key = JSON.stringify([completed, shared]);
  if (progress.rendered === key) return;
  render(h(CampaignProgress, { completed, shared }), el('campaign-progress-panel'));
  progress.rendered = key;
}

async function refresh(progress: Progress, level: number, won: boolean) {
  try {
    const legacy = browserStorage();
    const raw = legacy?.getItem('kinetic-completed') ?? null;
    const db = await openPersonalProgress();
    try {
      await db.migrate(raw);
      if (won && isCampaignMission(level)) await db.record(level);
      progress.completed = await db.count();
      // Keep the old bounded mirror for rollback builds, not as the source of truth.
      recordCompletion(legacy, level, won);
    } finally {
      db.close();
    }
  } catch {
    progress.completed = null;
    progress.last = undefined;
  }
  show(progress);
}

export function updateCampaign(s: EditorState, roomCompleted?: number) {
  let progress = states.get(s);
  if (!progress) {
    progress = { completed: null, queue: Promise.resolve() };
    states.set(s, progress);
  }
  progress.shared = Number.isSafeInteger(roomCompleted) && roomCompleted! >= 0 ? roomCompleted : undefined;
  show(progress);
  const level = s.level;
  const won = s.won && s.member?.role !== 'viewer';
  const key = JSON.stringify([level, won]);
  if (progress.last === key) return;
  progress.last = key;
  const target = progress;
  target.queue = target.queue.then(() => refresh(target, level, won));
}
