import { describe, expect, it } from 'vitest';
import { previewRetry } from './rejected-retry.ts';
import { rejectedEdit } from './rejected-edit.ts';
import { pendingEdit } from './outbox-recovery.ts';
import type { Command } from '../shared/machine-commands.ts';
import type { Blueprint, Part } from '../shared/machine.ts';

const actor = 'bbbbbbbb-bbbb-4bbb-bbbb-bbbbbbbbbbbb';
const id = 'cccccccc-cccc-4ccc-cccc-cccccccccccc';
const part: Part = { id: 'ball-1', kind: 'ball', x: 100, y: 100, a: 0 };
const empty: Blueprint = { parts: [], links: [] };

function draft(edit: Command, reason: 'conflict' | 'invalid' | 'id-reused' = 'conflict') {
  return rejectedEdit(
    pendingEdit('a'.repeat(24), actor, { t: 'edit-command', v: 1, commandId: id, expectedRev: 5, edit }),
    { t: 'edit-reject', commandId: id, rev: 6, reason },
  );
}

describe('Explicit draft retry', () => {
  it('allows a compatible placement but refuses duplicate or unavailable parts', () => {
    const put = draft({ t: 'put', part });
    expect(previewRetry(put, empty, -1)).toMatchObject({ edit: { t: 'put', part } });
    expect(previewRetry(put, { ...empty, parts: [part] }, -1)).toHaveProperty('reason');
    expect(previewRetry(put, empty, -2)).toHaveProperty('reason');
  });

  it('preserves the original pose precondition and never mutates the blueprint', () => {
    const edit = draft({ t: 'edit', base: part, part: { ...part, x: 120 } });
    const design = { ...empty, parts: [part] };
    expect(previewRetry(edit, design, -1)).toHaveProperty('edit');
    expect(design.parts[0].x).toBe(100);
    expect(previewRetry(edit, { ...empty, parts: [{ ...part, x: 110 }] }, -1)).toHaveProperty('reason');
    expect(previewRetry(edit, empty, -1)).toHaveProperty('reason');
  });

  it('refuses destructive or unverified commands and non-conflict rejections', () => {
    expect(previewRetry(draft({ t: 'delete', id: part.id }), empty, -1)).toHaveProperty('reason');
    expect(previewRetry(draft({ t: 'put', part }, 'id-reused'), empty, -1)).toHaveProperty('reason');
    expect(previewRetry(draft({ t: 'put', part }, 'invalid'), empty, -1)).toHaveProperty('reason');
  });
});
