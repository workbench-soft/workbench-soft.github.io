import { h, render } from 'preact';
import { CampaignProgress } from '../components/kinetic/ProgressMetrics.tsx';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';
import { fetchPersonalCredit } from './personal-credit-client.ts';
import { CreditSync, type CreditSyncStatus } from './campaign-credit-sync.ts';
import { refreshDeviceProgress, readDeviceProgress } from './campaign-progress-device.ts';

type Progress = {
  completed: number | null;
  shared?: number;
  verified?: number;
  last?: string;
  rendered?: string;
  queue: Promise<void>;
  sync?: CreditSync;
  status?: CreditSyncStatus;
};
const states = new WeakMap<EditorState, Progress>();

function show(progress: Progress) {
  const { completed, shared, verified, status, sync } = progress;
  const key = JSON.stringify([completed, shared, verified, status, !!sync]);
  if (progress.rendered === key) return;
  render(
    h(CampaignProgress, { completed, shared, verified, status, onRefresh: sync && (() => sync.request()) }),
    el('campaign-progress-panel'),
  );
  progress.rendered = key;
}

async function refresh(progress: Progress, level: number, won: boolean, room: string, actor?: string) {
  let credits: Awaited<ReturnType<typeof fetchPersonalCredit>> | undefined;
  if (actor) {
    try {
      credits = await fetchPersonalCredit(room, actor);
      progress.verified = credits.completed.length;
    } catch {
      // Retain the last confirmed count; the sync status explains it may be stale.
    }
  }
  let saved = false;
  try {
    progress.completed = await refreshDeviceProgress(level, won, actor, credits);
    saved = true;
  } catch {
    if (!actor) progress.last = undefined;
  }
  show(progress);
  if (saved) window.dispatchEvent(new Event('kinetic-campaign-updated'));
  return saved && (!actor || credits !== undefined);
}

function creditSync(s: EditorState, progress: Progress) {
  return new CreditSync(
    () => refresh(progress, s.level, false, s.room, s.member?.participantId),
    () => s.connected && !!s.member && !s.membershipDenied && navigator.onLine !== false,
    (status) => {
      progress.status = status;
      show(progress);
    },
  );
}

export function updateCampaign(s: EditorState, roomCompleted?: number, reconnected = false) {
  let progress = states.get(s);
  if (!progress) {
    progress = { completed: null, queue: Promise.resolve() };
    states.set(s, progress);
  }
  progress.shared = Number.isSafeInteger(roomCompleted) && roomCompleted! >= 0 ? roomCompleted : undefined;
  const level = s.level;
  const won = s.won && s.member?.role !== 'viewer';
  const actor = s.member?.participantId;
  if (actor) progress.sync ??= creditSync(s, progress);
  show(progress);
  const key = JSON.stringify([level, won, actor, progress.shared]);
  if (!reconnected && progress.last === key) return;
  progress.last = key;
  if (progress.sync) progress.sync.request();
  else {
    const target = progress;
    target.queue = target.queue.then(async () => {
      await refresh(target, level, won, s.room);
    });
  }
}

export async function refreshDeviceCampaign(s: EditorState) {
  const progress = states.get(s);
  if (!progress) return;
  try {
    progress.completed = await readDeviceProgress();
  } catch {
    progress.completed = null;
  }
  show(progress);
}
