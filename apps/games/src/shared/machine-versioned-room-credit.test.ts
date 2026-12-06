import { describe, expect, it } from 'vitest';
import { MachineRoomSession } from '../../worker/machine-room-session.ts';
import { CAMPAIGN_KEY } from '../../worker/machine-room-campaign.ts';
import { creditKey, decodeCredit } from '../../worker/machine-personal-credit.ts';
import type { RoomStorage } from '../../worker/machine-room-storage.ts';
import { decodeCampaign } from './machine-campaign-ledger.ts';
import { currentMissionProgressIdentity } from './machine-mission-progress.ts';
import { FIRST_CAMPAIGN } from './machine-campaign.ts';

const actor = 'aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa';
const hooks = {
  hasPeers: () => false,
  broadcast: () => undefined,
  changed: () => undefined,
  victory: () => undefined,
};

describe('W02 versioned room and participant persistence', () => {
  it('commits a generated victory identity to both ledgers and retains it on reload', async () => {
    const values = new Map<string, unknown>();
    const storage: RoomStorage = {
      get: async (keys) => new Map(keys.filter((key) => values.has(key)).map((key) => [key, values.get(key)])),
      put: async (entries) => {
        for (const [key, value] of Object.entries(entries)) values.set(key, structuredClone(value));
      },
    };
    const room = new MachineRoomSession(storage);
    await room.load();
    await room.transport({ t: 'level', level: FIRST_CAMPAIGN }, hooks);
    const result = await room.versionedEdit(
      {
        t: 'edit-command',
        v: 1,
        commandId: 'dddddddd-dddd-4ddd-dddd-dddddddddddd',
        expectedRev: room.record.rev,
        edit: { t: 'put', part: { id: 'ramp-a', kind: 'ramp', x: 300, y: 300, a: 0 } },
      },
      actor,
    );
    expect(result.t).toBe('edit-ack');
    const identity = await currentMissionProgressIdentity(FIRST_CAMPAIGN);
    expect(identity).toBeDefined();
    room.sim.won = true;
    await room.victory();
    const shared = decodeCampaign(values.get(CAMPAIGN_KEY));
    const personal = decodeCredit(values.get(creditKey(actor)));
    expect(shared.identities).toEqual([identity]);
    expect(personal.identities).toEqual([identity]);
    const restored = new MachineRoomSession(storage);
    await restored.load();
    expect(restored.record.won).toBe(true);
    expect(restored.campaign.count).toBe(1);
    await restored.victory();
    expect(decodeCampaign(values.get(CAMPAIGN_KEY))).toEqual(shared);
    expect(decodeCredit(values.get(creditKey(actor)))).toEqual(personal);
  });
});
