import { expect, it } from 'vitest';
import { tutorialRecovery } from './tutorial-guidance.ts';
import { tutorialEditor } from './tutorial-session-fixture.ts';
import { platform, starterParts, tutorialAt, wire } from './tutorial-test-fixtures.ts';

it('directs a skipped inventory lesson back to choosing a platform before placement', () => {
  const editor = tutorialEditor();
  const record = tutorialAt(1);
  expect(tutorialRecovery(editor, record)).toBe('choosePlatform');
  editor.placement = 'ball';
  expect(tutorialRecovery(editor, record)).toBe('choosePlatform');
  editor.placement = 'beam';
  expect(tutorialRecovery(editor, record)).toBeUndefined();
  expect(tutorialRecovery(editor, { ...record, achieved: true })).toBeUndefined();
});

it.each([3, 4])('recovers a missing platform for lesson %s without rejecting another available platform', (index) => {
  const editor = tutorialEditor();
  const record = tutorialAt(index, { platform: { id: 'removed', x: 0, y: 0, a: 0 } });
  expect(tutorialRecovery(editor, record)).toBe('missingPlatform');
  editor.design.parts = [{ ...platform, kind: 'ramp' }];
  expect(tutorialRecovery(editor, record)).toBe('missingPlatform');
  editor.design.parts = [platform];
  expect(tutorialRecovery(editor, record)).toBeUndefined();
});

it('requires the exact directed switch wire before attempting to debug the motor', () => {
  const editor = tutorialEditor();
  const record = tutorialAt(9);
  editor.design.parts = structuredClone(starterParts);
  for (const links of [[], [{ ...wire, from: wire.to, to: wire.from }], [{ ...wire, type: 'belt' as const }]]) {
    editor.design.links = links;
    expect(tutorialRecovery(editor, record)).toBe('wireFirst');
  }
  for (const type of ['wire', undefined] as const) {
    editor.design.links = [{ ...wire, type }];
    expect(tutorialRecovery(editor, record)).toBeUndefined();
  }
  editor.design.parts = starterParts.slice(1);
  expect(tutorialRecovery(editor, record)).toBe('missingStarter');
});

it('returns to Edit for a missing wire and starts a real run once a connected switch is already on', () => {
  const editor = tutorialEditor();
  const record = tutorialAt(9);
  editor.design.parts = starterParts.map((part) => (part.id === wire.from ? { ...part, switchOn: true } : part));
  for (const phase of ['running', 'paused', 'victory', 'timeout'] as const) {
    editor.phase = phase;
    expect(tutorialRecovery(editor, record)).toBe('resetFirst');
  }
  editor.phase = 'edit';
  editor.design.links = [wire];
  expect(tutorialRecovery(editor, record)).toBe('runFirst');
  editor.phase = 'paused';
  expect(tutorialRecovery(editor, record)).toBe('runFirst');
});

it('provides actionable phase recovery when preceding run/pause lessons were skipped', () => {
  const editor = tutorialEditor();
  expect(tutorialRecovery(editor, tutorialAt(6))).toBe('runFirst');
  expect(tutorialRecovery(editor, tutorialAt(7))).toBe('runFirst');
  expect(tutorialRecovery(editor, tutorialAt(7, { resetArmed: true }))).toBeUndefined();
  editor.phase = 'timeout';
  expect(tutorialRecovery(editor, tutorialAt(6))).toBe('resetFirst');
  for (const index of [0, 1, 2, 3, 4, 8]) expect(tutorialRecovery(editor, tutorialAt(index))).toBe('resetFirst');
  editor.phase = 'running';
  expect(tutorialRecovery(editor, tutorialAt(6))).toBeUndefined();
});
