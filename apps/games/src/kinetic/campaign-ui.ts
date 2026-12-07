import { h, render } from 'preact';
import { CampaignProgress } from '../components/kinetic/ProgressMetrics.tsx';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';
import { CreditSync } from './campaign-credit-sync.ts';
import { readDeviceProgress } from './campaign-progress-device.ts';
import { refreshCampaign, type Progress } from './campaign-progress-refresh.ts';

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

function creditSync(s: EditorState, progress: Progress) {
  return new CreditSync(
    () => refreshCampaign(progress, s, s.level, false, show, s.member?.participantId),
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
      await refreshCampaign(target, s, level, won, show);
    });
  }
}

export function refreshRoomCredits(s: EditorState) {
  if (s.connected && s.member && !s.membershipDenied) states.get(s)?.sync?.request();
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
