import type { EditorState } from './state.ts';

export type RoomCampaignHistory = { completed: readonly number[]; stale: boolean };
const histories = new WeakMap<EditorState, RoomCampaignHistory>();

export function roomCampaignHistory(s: EditorState) {
  if (!s.member || s.membershipDenied) return undefined;
  return histories.get(s);
}

export function updateRoomCampaignHistory(s: EditorState, completed?: readonly number[]) {
  const before = histories.get(s);
  if (!completed) {
    if (!histories.delete(s)) return;
  } else {
    if (
      before &&
      !before.stale &&
      before.completed.length === completed.length &&
      completed.every((id, i) => id === before.completed[i])
    )
      return;
    histories.set(s, { completed: [...completed], stale: false });
  }
  window.dispatchEvent(new Event('kinetic-room-campaign-updated'));
}

export function staleRoomCampaignHistory(s: EditorState) {
  const before = histories.get(s);
  if (!before || before.stale) return;
  histories.set(s, { ...before, stale: true });
  window.dispatchEvent(new Event('kinetic-room-campaign-updated'));
}
