import { h, render } from 'preact';
import { CampaignProgress } from '../components/kinetic/ProgressMetrics.tsx';
import { recordCompletion } from './campaign-progress.ts';
import { browserStorage } from './library-preferences.ts';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';
import { openPersonalProgress } from './personal-progress-storage.ts';
import { fetchPersonalCredit } from './personal-credit-client.ts';
import { isCampaignMission } from '../shared/machine-campaign-ledger.ts';

type Progress = {
  completed: number | null;
  shared?: number;
  verified?: number;
  last?: string;
  rendered?: string;
  queue: Promise<void>;
};
const states = new WeakMap<EditorState, Progress>();

function show(progress: Progress) {
  const { completed, shared, verified } = progress;
  const key = JSON.stringify([completed, shared, verified]);
  if (progress.rendered === key) return;
  render(h(CampaignProgress, { completed, shared, verified }), el('campaign-progress-panel'));
  progress.rendered = key;
}

async function refresh(progress: Progress, level: number, won: boolean, room: string, actor?: string) {
  let credits: Awaited<ReturnType<typeof fetchPersonalCredit>> | undefined;
  if (actor) {
    try {
      credits = await fetchPersonalCredit(room, actor);
      progress.verified = credits.completed.length;
    } catch {
      progress.verified = undefined;
      progress.last = undefined;
    }
  }
  try {
    const legacy = browserStorage();
    const raw = legacy?.getItem('kinetic-completed') ?? null;
    const db = await openPersonalProgress();
    try {
      await db.migrate(raw);
      if (credits) await db.importCredits(credits);
      else if (!actor && won && isCampaignMission(level)) await db.record(level);
      progress.completed = await db.count();
      // Keep the old bounded mirror for rollback builds, not as the source of truth.
      if (credits?.completed.includes(level) || (!actor && won)) recordCompletion(legacy, level, true);
    } finally {
      db.close();
    }
  } catch {
    progress.completed = null;
    progress.last = undefined;
  }
  show(progress);
  window.dispatchEvent(new Event('kinetic-campaign-updated'));
}

export function updateCampaign(s: EditorState, roomCompleted?: number, reconnected = false) {
  let progress = states.get(s);
  if (!progress) {
    progress = { completed: null, queue: Promise.resolve() };
    states.set(s, progress);
  }
  progress.shared = Number.isSafeInteger(roomCompleted) && roomCompleted! >= 0 ? roomCompleted : undefined;
  show(progress);
  const level = s.level;
  const won = s.won && s.member?.role !== 'viewer';
  const actor = s.member?.participantId;
  const key = JSON.stringify([level, won, actor]);
  if (!reconnected && progress.last === key) return;
  progress.last = key;
  const target = progress;
  target.queue = target.queue.then(() => refresh(target, level, won, s.room, actor));
}

export async function refreshDeviceCampaign(s: EditorState) {
  const progress = states.get(s);
  if (!progress) return;
  try {
    const db = await openPersonalProgress();
    try {
      progress.completed = await db.count();
    } finally {
      db.close();
    }
  } catch {
    progress.completed = null;
  }
  show(progress);
}
