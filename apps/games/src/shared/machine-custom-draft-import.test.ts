import { describe, expect, it } from 'vitest';
import { createCustomDraft } from './machine-custom-draft.ts';
import { parsePrivateMission, PRIVATE_MISSION_BYTES } from './machine-custom-draft-import.ts';
import { part } from './machine-puzzle-builder.ts';

function fixture() {
  return createCustomDraft(
    {
      parts: [part('beam', 'beam', 480, 300), part('ball', 'ball', 480, 100), part('ramp', 'ramp', 720, 300)],
      links: [],
    },
    { title: 'Catch', description: 'Stop the ball.', hint: '', targetId: 'ball', lockedIds: ['ramp'], x: 480, y: 270 },
  );
}

describe('Private mission draft import', () => {
  it('restores source order, locks, target, and author text with an exact roundtrip', () => {
    const draft = fixture();
    const { design, options } = parsePrivateMission(JSON.stringify(draft));
    expect(design.parts.map((p) => p.id)).toEqual(['solution-0', 'challenge-1', 'challenge-2']);
    expect(options.lockedIds).toEqual(['challenge-2']);
    expect(options.targetId).toBe('challenge-1');
    expect(createCustomDraft(design, options)).toEqual(draft);
    expect(createCustomDraft(design, { ...options, title: 'Edited' }).level.title).toBe('Edited');
    expect(draft.level.title).toBe('Catch');
  });

  it('accepts reordered JSON object fields without changing the mission', () => {
    const draft = fixture();
    const reordered = { ...draft, level: { ...draft.level, title: draft.level.title } };
    const raw = JSON.stringify(reordered, (_, value: unknown) =>
      value && typeof value === 'object' && !Array.isArray(value)
        ? Object.fromEntries(Object.entries(value).toReversed())
        : value,
    );
    const { design, options } = parsePrivateMission(raw);
    expect(createCustomDraft(design, options)).toEqual(draft);
  });

  it.each([
    (draft: ReturnType<typeof fixture>) => ({ ...draft, schemaVersion: 2 }),
    (draft: ReturnType<typeof fixture>) => ({ ...draft, visibility: 'public' }),
    (draft: ReturnType<typeof fixture>) => ({ ...draft, victory: true }),
    (draft: ReturnType<typeof fixture>) => ({ ...draft, solutionEvents: [] }),
    (draft: ReturnType<typeof fixture>) => ({ ...draft, solution: [draft.level.parts[0]] }),
    (draft: ReturnType<typeof fixture>) => ({ ...draft, level: { ...draft.level, budget: 0 } }),
    (draft: ReturnType<typeof fixture>) => ({ ...draft, level: { ...draft.level, inventory: { beam: 2 } } }),
    (draft: ReturnType<typeof fixture>) => ({
      ...draft,
      level: { ...draft.level, goals: [{ ...draft.level.goals[0], maxSpeed: 999 }] },
    }),
    (draft: ReturnType<typeof fixture>) => ({ ...draft, solution: [{ ...draft.solution[0], id: 'solution-99' }] }),
  ])('rejects tampering or unsupported formats', (change) => {
    expect(() => parsePrivateMission(JSON.stringify(change(fixture())))).toThrow(
      'Invalid or unsupported private delivery mission.',
    );
  });

  it('rejects malformed JSON and excessive bytes before decoding', () => {
    expect(() => parsePrivateMission('{')).toThrow('Invalid private mission JSON.');
    expect(() => parsePrivateMission('é'.repeat(PRIVATE_MISSION_BYTES / 2 + 1))).toThrow('too large');
    expect(() => parsePrivateMission('null')).toThrow('Invalid or unsupported private delivery mission.');
    expect(() => parsePrivateMission(JSON.stringify({ ...fixture(), level: null }))).toThrow(
      'Invalid or unsupported private delivery mission.',
    );
  });
});
