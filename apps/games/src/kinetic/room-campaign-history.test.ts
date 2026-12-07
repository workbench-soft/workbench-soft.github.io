// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { roomCampaignHistory, staleRoomCampaignHistory, updateRoomCampaignHistory } from './room-campaign-history.ts';
import type { EditorState } from './state.ts';

function editor(room: string) {
  return {
    room,
    member: { participantId: crypto.randomUUID(), role: 'viewer' },
    membershipDenied: false,
  } as unknown as EditorState;
}

describe('Shared campaign history', () => {
  it('isolates room state, copies history and avoids duplicate notifications', () => {
    const a = editor('a');
    const b = editor('b');
    const updated = vi.fn<() => void>();
    window.addEventListener('kinetic-room-campaign-updated', updated);
    try {
      const source = [3];
      updateRoomCampaignHistory(a, source);
      const first = roomCampaignHistory(a);
      source.push(4);
      expect(first).toEqual({ completed: [3], stale: false });
      expect(roomCampaignHistory(b)).toBeUndefined();
      updateRoomCampaignHistory(a, [3]);
      expect(roomCampaignHistory(a)).toBe(first);
      expect(updated).toHaveBeenCalledOnce();
      staleRoomCampaignHistory(a);
      expect(roomCampaignHistory(a)).toEqual({ completed: [3], stale: true });
      updateRoomCampaignHistory(a, [3, 4]);
      expect(roomCampaignHistory(a)).toEqual({ completed: [3, 4], stale: false });
      expect(updated).toHaveBeenCalledTimes(3);
    } finally {
      window.removeEventListener('kinetic-room-campaign-updated', updated);
    }
  });

  it('hides history after access denial and clears unsupported legacy responses', () => {
    const s = editor('room');
    updateRoomCampaignHistory(s, [3]);
    s.membershipDenied = true;
    expect(roomCampaignHistory(s)).toBeUndefined();
    s.membershipDenied = false;
    updateRoomCampaignHistory(s);
    expect(roomCampaignHistory(s)).toBeUndefined();
    updateRoomCampaignHistory(s, []);
    expect(roomCampaignHistory(s)).toEqual({ completed: [], stale: false });
  });
});
