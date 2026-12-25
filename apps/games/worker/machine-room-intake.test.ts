import { describe, expect, it, vi } from 'vitest';
import { RoomIntake } from './machine-room-intake.ts';
import { MEMBERS_KEY } from './machine-room-members.ts';
import { ROOM_KEY } from './machine-room-storage.ts';
import { ROOM_FAILURE_HEADER } from './machine-room-unavailable.ts';
import { TranslationStorage } from './machine-translate-fixture.ts';

async function open(value: string | undefined, held?: string) {
  const storage = new TranslationStorage();
  if (held) storage.values.set(held, {});
  const load = vi.fn<() => Promise<void>>(async () => {});
  const intake = new RoomIntake();
  await intake.start({ KINETIC_NEW_ROOMS: value }, storage, load);
  return { loaded: load.mock.calls.length === 1, answer: intake.answer() };
}

describe('KINETIC_NEW_ROOMS switch', () => {
  it.each([undefined, 'on', ''])('opens a new room when it is %j', async (value) => {
    expect(await open(value)).toEqual({ loaded: true, answer: undefined });
  });

  it('refuses a new room when off, before the load that would save it', async () => {
    const { loaded, answer } = await open('off');
    expect(loaded).toBe(false);
    expect(answer?.status).toBe(503);
    expect(answer?.headers.get(ROOM_FAILURE_HEADER)).toBe('quota');
  });

  it.each([ROOM_KEY, MEMBERS_KEY, 'design'])('keeps a room that holds %s open', async (key) => {
    expect(await open('off', key)).toEqual({ loaded: true, answer: undefined });
  });
});
