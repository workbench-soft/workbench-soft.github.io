import { describe, expect, it } from 'vitest';
import { personalCreditResponse } from '../../worker/machine-credit-http.ts';
import { CAMPAIGN_KEY } from '../../worker/machine-room-campaign.ts';
import { creditKey } from '../../worker/machine-personal-credit.ts';
import { RoomMembers } from '../../worker/machine-room-members.ts';
import type { RoomStorage } from '../../worker/machine-room-storage.ts';

const origin = 'https://games.example.test';
const path = '/games/ws/machine/' + 'a'.repeat(24) + '/credits';
const request = (token: string, body = {}, from = origin) =>
  new Request(origin + path, {
    method: 'POST',
    headers: { Origin: from, Cookie: 'kinetic_member_v1=' + token },
    body: JSON.stringify(body),
  });

describe('Kinetic credit retrieval', () => {
  it('returns only the authenticated participant history, including after server reconstruction', async () => {
    const values = new Map<string, unknown>();
    const storage: RoomStorage = {
      get: async (keys) => new Map(keys.filter((key) => values.has(key)).map((key) => [key, values.get(key)])),
      put: async (entries) => {
        for (const [key, value] of Object.entries(entries)) values.set(key, structuredClone(value));
      },
    };
    const members = new RoomMembers(storage);
    const editor = await members.issue('editor');
    const viewer = await members.issue('viewer');
    await storage.put({
      [creditKey(editor.member.participantId)]: { schemaVersion: 1, completed: [-19, 3] },
      [CAMPAIGN_KEY]: { schemaVersion: 1, catalogVersion: 1, completed: [-19, 3, 4] },
    });
    const restored = new RoomMembers(storage);
    const response = await personalCreditResponse(request(editor.token), restored, storage);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(await response.json()).toEqual({
      schemaVersion: 1,
      catalogVersion: 1,
      participantId: editor.member.participantId,
      completed: [-19, 3],
      sharedCompleted: [-19, 3, 4],
    });
    const forged = request(viewer.token, { participantId: editor.member.participantId });
    const own = await personalCreditResponse(forged, restored, storage);
    expect(await own.json()).toMatchObject({
      participantId: viewer.member.participantId,
      completed: [],
      sharedCompleted: [-19, 3, 4],
    });
    const crossOrigin = request(editor.token, {}, 'https://other.example.test');
    expect((await personalCreditResponse(crossOrigin, restored, storage)).status).toBe(403);
    expect((await personalCreditResponse(request('invalid'), restored, storage)).status).toBe(403);
    await restored.revoke(editor.member.participantId);
    expect((await personalCreditResponse(request(editor.token), restored, storage)).status).toBe(403);
  });
});
