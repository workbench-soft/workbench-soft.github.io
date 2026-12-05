import { expect, it } from 'vitest';
import { newTutorial } from './tutorial-model.ts';
import { decodeTutorial, tutorialDestination } from './tutorial-record.ts';
import { tutorialAt, tutorialRoom } from './tutorial-test-fixtures.ts';

it.each([
  { schemaVersion: 2 },
  { room: 'https://example.com/' },
  { room: 'a'.repeat(24) },
  { language: 'xx' },
  { active: 'false' },
  { achieved: 1 },
  { resetArmed: 1 },
  { index: -1 },
  { index: 0.2 },
  { index: 12 },
  { index: Infinity },
  { outcomes: 'done' },
  { outcomes: ['done'] },
  { index: 1, outcomes: ['unknown'] },
  { index: 11, achieved: true, outcomes: Array(11).fill('done') },
  { index: 2, outcomes: Array(2) },
  { platform: { id: 'x', x: NaN, y: 0, a: 0 } },
  { platform: { id: 'x', x: 0, y: 8193, a: 0 } },
  { platform: { id: '<script>', x: 0, y: 0, a: 0 } },
  { platform: { id: 'x', x: 0, y: 0, a: 10001 } },
  { returnTo: { kind: 'url', id: 'javascript:alert(1)' } },
  { returnTo: { kind: 'room', id: tutorialRoom + '#invite=secret' } },
  { returnTo: { kind: 'draft', id: '../file' } },
])('rejects invalid records at the persistence boundary: %j', (change) => {
  expect(decodeTutorial({ ...newTutorial(tutorialRoom), ...change })).toBeUndefined();
});

it('validates destination identities, retaining no URL, query or invitation data', () => {
  expect(tutorialDestination({ kind: 'room', id: tutorialRoom, invite: 'secret' })).toEqual({
    kind: 'room',
    id: tutorialRoom,
  });
  expect(tutorialDestination({ kind: 'room', id: 'b'.repeat(24) })).toEqual({ kind: 'room', id: 'b'.repeat(24) });
  expect(tutorialDestination({ kind: 'draft', id: '00000000-0000-4000-8000-000000000000' })?.kind).toBe('draft');
  expect(tutorialDestination(null)).toBeUndefined();
  expect(tutorialDestination({ kind: 'room', id: 42 })).toBeUndefined();
  expect(tutorialDestination({ kind: 'draft', id: tutorialRoom })).toBeUndefined();
});

it('returns an independent bounded normalized record and refuses invalid new workspaces', () => {
  const original = tutorialAt(4, { platform: { id: 'learned', x: 1, y: 2, a: 0.5 } });
  const decoded = decodeTutorial({ ...original, arbitrary: 'discard' })!;
  expect(decoded).toEqual(original);
  decoded.outcomes[0] = 'skipped';
  decoded.platform!.x = 9;
  expect(original.outcomes[0]).toBe('done');
  expect(original.platform!.x).toBe(1);
  expect(() => newTutorial('invalid')).toThrow('Invalid tutorial workshop.');
  expect(decodeTutorial(null)).toBeUndefined();
  expect(decodeTutorial([])).toBeUndefined();
});
