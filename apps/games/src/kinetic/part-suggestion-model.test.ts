import { describe, expect, it } from 'vitest';
import type { Kind, Part } from '../shared/machine.ts';
import { placementState } from './placement-test-support.ts';
import { armPlacement } from './placement-draft.ts';
import { partSuggestions } from './part-suggestion-model.ts';
import { rememberSuggestedSource } from './part-suggestion-state.ts';
import { selectOnly } from './selection-state.ts';
import { portCandidate } from './port-authoring-candidate.ts';
import { placementSnap } from './placement-snap.ts';

function workshop(kind: Kind) {
  const s = placementState();
  s.design = { parts: [{ id: 'source', kind, x: 480, y: 310, a: 0 }], links: [] };
  selectOnly(s, 'source');
  armPlacement(s, null);
  return s;
}

describe('part suggestions', () => {
  it('offers pulleys after placing a Motor wheel in repeat mode', () => {
    const s = workshop('wheel');
    armPlacement(s, 'wheel');
    expect(partSuggestions(s, 'saved')).toBeUndefined();
    rememberSuggestedSource(s, 'source');
    const guide = partSuggestions(s, 'saved');
    expect(guide?.channel).toBe('belt');
    expect(guide?.options.map((item) => [item.action, item.kind])).toEqual([
      ['add', 'pulleySmall'],
      ['add', 'pulleyLarge'],
    ]);
    const first = guide?.options[0];
    expect(first?.action === 'add' && first.point.x).toBeGreaterThan(480);
    armPlacement(s, 'crate');
    expect(partSuggestions(s, 'saved')).toBeUndefined();
  });

  it('keeps the guide in place while dragging the selected part', () => {
    const s = workshop('wheel');
    const before = partSuggestions(s, 'saved');
    const base = s.design.parts[0]!;
    s.drag = { id: base.id, x: base.x, y: base.y, startX: base.x, startY: base.y, base };
    expect(partSuggestions(s, 'saved')).toEqual(before);
  });

  it.each([
    ['gearDrive', 'gearSmall', 'gear'],
    ['pulleyDrive', 'pulleySmall', 'belt'],
    ['wheel', 'pulleySmall', 'belt'],
    ['airCompressor', 'pneumaticPiston', 'hose'],
    ['manualSwitch', 'switchedWheel', 'wire'],
  ] satisfies [Kind, Kind, string][])('suggests a connectable %s companion', (source, kind, channel) => {
    const s = workshop(source);
    const guide = partSuggestions(s, 'saved');
    const addition = guide?.options.find((option) => option.kind === kind);
    expect(addition).toMatchObject({ action: 'add', point: { x: expect.any(Number), y: expect.any(Number) } });
    const raw: Part = { id: 'added', kind, ...(addition?.action === 'add' ? addition.point : { x: 0, y: 0 }), a: 0 };
    const target = { ...raw, ...placementSnap(s, raw) };
    s.design.parts.push(target);
    expect(portCandidate(s.design, -1, 'source', 'added')?.link.type).toBe(channel);
    selectOnly(s, target.id);
    expect(partSuggestions(s, 'saved')?.options[0]).toMatchObject({
      action: 'connect',
      target: 'source',
    });
  });

  it('checks world bounds, mission stock and editing availability', () => {
    const s = workshop('paddle');
    expect(partSuggestions(s, 'waiting')).toBeUndefined();
    s.design.parts[0]!.y = -8192;
    expect(partSuggestions(s, 'saved')?.options).toEqual([]);
    s.design.parts[0]!.y = 300;
    s.level = 3;
    const permitted = partSuggestions(s, 'saved')?.options.map(({ kind }) => kind);
    expect(permitted).toEqual([]);
    s.phase = 'paused';
    expect(partSuggestions(s, 'saved')).toBeUndefined();
  });
});
