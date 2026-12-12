import { describe, expect, it } from 'vitest';
import { CAMPAIGN_SERIES } from '../shared/machine-campaign-series.ts';
import { readCampaignSession, rememberCampaignSession } from './campaign-session.ts';

const gravity = CAMPAIGN_SERIES[0]!.missions[0]!.id;
const logic = CAMPAIGN_SERIES.find((series) => series.id === 'logic')!.missions[0]!.id;
const roomA = 'p-' + 'a'.repeat(24);
const roomB = 'p-' + 'b'.repeat(24);
const local = 'local-00000000-0000-4000-8000-000000000001';

function storage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
  };
}

describe('Campaign workshop references', () => {
  it('keeps separate rooms and local drafts for each campaign', () => {
    const store = storage();
    rememberCampaignSession(store, roomA, gravity);
    rememberCampaignSession(store, roomB, logic);
    rememberCampaignSession(store, local, gravity);
    expect(readCampaignSession(store, 'gravity', false)).toEqual({ room: roomA, level: gravity });
    expect(readCampaignSession(store, 'logic', false)).toEqual({ room: roomB, level: logic });
    expect(readCampaignSession(store, 'gravity', true)).toEqual({ room: local, level: gravity });
    expect(readCampaignSession(store, 'logic', true)).toBeUndefined();
  });

  it('rejects corrupt or cross-campaign saved routes', () => {
    const store = storage();
    expect(() => rememberCampaignSession(store, 'invalid', gravity)).toThrow('campaign-workshop-invalid');
    store.setItem('kinetic-campaign-v1-gravity-room', JSON.stringify({ room: roomA, level: logic }));
    expect(readCampaignSession(store, 'gravity', false)).toBeUndefined();
  });
});
