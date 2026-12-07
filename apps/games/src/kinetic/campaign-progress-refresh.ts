import type { EditorState } from './state.ts';
import { fetchPersonalCredit } from './personal-credit-client.ts';
import type { CreditSync, CreditSyncStatus } from './campaign-credit-sync.ts';
import { refreshDeviceProgress } from './campaign-progress-device.ts';
import { staleRoomCampaignHistory, updateRoomCampaignHistory } from './room-campaign-history.ts';

export type Progress = {
  completed: number | null;
  shared?: number;
  verified?: number;
  last?: string;
  rendered?: string;
  queue: Promise<void>;
  sync?: CreditSync;
  status?: CreditSyncStatus;
};

export async function refreshCampaign(
  progress: Progress,
  s: EditorState,
  level: number,
  won: boolean,
  show: (progress: Progress) => void,
  actor?: string,
) {
  let credits: Awaited<ReturnType<typeof fetchPersonalCredit>> | undefined;
  if (actor) {
    try {
      credits = await fetchPersonalCredit(s.room, actor);
      if (s.membershipDenied || s.member?.participantId !== actor) return false;
      progress.verified = credits.completed.length;
      updateRoomCampaignHistory(s, credits.sharedCompleted);
    } catch {
      staleRoomCampaignHistory(s);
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
