import { describe, expect, it } from 'vitest';
import { KINETIC_LANGS } from './i18n/lang.ts';
import { roomActivityCopy } from './room-activity-copy.ts';
import { roomSnapshotsCopy } from './room-snapshots-copy.ts';
import { roomRolesCopy } from './room-roles-copy.ts';
import { actorName, operationName, relativeTime } from './room-records-format.ts';

const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).toSorted();
const strings = (value: unknown): string[] =>
  typeof value === 'string' ? [value] : Object.values(value as object).flatMap(strings);

describe('Kinetic room activity, snapshot and role copy', () => {
  it('ships every string in all 9 languages with the English placeholders', () => {
    for (const copy of [roomActivityCopy, roomSnapshotsCopy, roomRolesCopy]) {
      const { lang: _lang, ...en } = copy('en');
      for (const lang of KINETIC_LANGS) {
        const { lang: picked, ...local } = copy(lang);
        expect(picked).toBe(lang);
        const english = strings(en);
        const translated = strings(local);
        expect(translated).toHaveLength(english.length);
        translated.forEach((text, i) => {
          expect(text.trim()).not.toBe('');
          expect(placeholders(text)).toEqual(placeholders(english[i]!));
        });
      }
    }
  });

  it('names actors without ids and maps edit types to translated actions', () => {
    const en = roomActivityCopy('en');
    expect(actorName(en, { who: 2, role: 'editor' })).toBe('Member 2 · Editor');
    expect(actorName(en, { who: 2, role: 'editor', self: true })).toBe('You');
    expect(actorName(en, { who: 0 })).toBe('Guest');
    expect(actorName(en, { who: 0, former: true })).toBe('Former member');
    expect(actorName(roomActivityCopy('ru'), { who: 1, role: 'owner' })).toBe('Участник 1 · Владелец');
    expect(operationName(en, 'put')).toBe('Added a part');
    expect(operationName(en, 'snapshot-restore')).toBe('Restored a snapshot');
    expect(operationName(en, 'constructor')).toBe('Edited the design');
  });

  it('formats when through the platform in each language', () => {
    const now = Date.UTC(2026, 11, 10, 12);
    expect(relativeTime('en', now - 3 * 60_000, now)).toBe('3 minutes ago');
    expect(relativeTime('en', now - 2_000, now)).toBe('now');
    expect(relativeTime('de', now - 2 * 3_600_000, now)).toBe('vor 2 Stunden');
    expect(relativeTime('en', undefined, now)).toBe('');
  });
});
