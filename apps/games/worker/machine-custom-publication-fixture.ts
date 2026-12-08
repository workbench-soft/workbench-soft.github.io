import { createCustomDraft } from '../src/shared/machine-custom-draft.ts';
import { playerChallengeFromDraft } from '../src/shared/machine-custom-player.ts';
import { createPlayerAttempt } from '../src/shared/machine-custom-attempt-record.ts';
import { part } from '../src/shared/machine-puzzle-builder.ts';
import type { RoomStorage } from './machine-room-storage.ts';

export function publicationFixture(title = 'Catch', y = 270, playerY = 300) {
  const draft = createCustomDraft(
    { parts: [part('ball', 'ball', 480, 100), part('beam', 'beam', 480, 300)], links: [] },
    { title, description: 'Catch the ball.', hint: 'Private hint', targetId: 'ball', lockedIds: [], x: 480, y },
  );
  const attempt = createPlayerAttempt(playerChallengeFromDraft(draft), [part('player-0', 'beam', 480, playerY)]);
  return { schemaVersion: 1, draft, attempt };
}

export class PublicationMemory implements RoomStorage {
  readonly entries = new Map<string, unknown>();
  writes = 0;
  fail = false;
  failDelete = false;
  alarmAt: number | null = null;
  async get(keys: string[]) {
    const values = new Map<string, unknown>();
    for (const key of keys) if (this.entries.has(key)) values.set(key, structuredClone(this.entries.get(key)));
    return values;
  }
  async delete(keys: string[]) {
    if (this.failDelete) throw Error('Storage delete failed');
    return keys.filter((key) => this.entries.delete(key)).length;
  }
  async getAlarm() {
    return this.alarmAt;
  }
  async setAlarm(when: number) {
    this.alarmAt = when;
  }
  async put(entries: Record<string, unknown>) {
    if (this.fail) throw Error('Storage write failed');
    this.writes++;
    for (const [key, value] of Object.entries(entries)) this.entries.set(key, structuredClone(value));
  }
}
