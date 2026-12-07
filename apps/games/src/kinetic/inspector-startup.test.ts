import { describe, expect, it } from 'vitest';
import { simpleInspectorFor } from './inspector-startup.ts';
import { inspectorCopy } from './inspector-copy.ts';

const room = 'p-123456789012345678901234';
const route = (path: string) => new URL(path, 'https://games.workbench-soft.com/games/kinetic/');

describe('Inspector startup', () => {
  it('opens the simple inspector only in a freshly chosen blank workshop', () => {
    expect(simpleInspectorFor(route('?room=' + room + '#sample-blank'))).toBe(true);
    for (const path of [
      '?room=' + room,
      '?room=' + room + '#sample-gravity',
      '?room=' + room + '#invite=' + 'a'.repeat(64),
      '?room=public#sample-blank',
      '?room=' + room + '&draft=local#sample-blank',
      '?new=1#sample-blank',
    ])
      expect(simpleInspectorFor(route(path))).toBe(false);
  });

  it.each(['en', 'ru', 'de', 'fr', 'es', 'zh', 'ja', 'ko', 'nb'])('provides unique group labels in %s', (locale) => {
    const { lang, ...copy } = inspectorCopy(locale);
    expect(lang).toBe(locale);
    expect(Object.values(copy).every(Boolean)).toBe(true);
    expect(new Set(Object.values(copy)).size).toBe(6);
  });
});
