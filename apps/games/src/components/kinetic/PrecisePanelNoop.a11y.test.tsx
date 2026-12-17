// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { applyPrecisePose } from '../../kinetic/precise-submit.ts';
import { poseSnapshot, type PoseChanges, type PoseValues } from '../../kinetic/precise-model.ts';
import type { Part } from '../../shared/machine.ts';
import { PrecisePanel } from './PrecisePanel.tsx';

const part: Part = { id: 'ball', kind: 'ball', x: 10, y: 20, a: 0 };
const send = vi.fn<(value: object) => boolean>();
const state = {
  design: { parts: [part], links: [] },
  selected: part.id,
  selectedIds: new Set([part.id]),
  connected: true,
  running: false,
  phase: 'edit' as const,
  member: undefined,
  send,
};
const pose = poseSnapshot(part);
const onApply = (key: string, values: PoseValues, changes: PoseChanges) =>
  applyPrecisePose(state, key, values, changes, 'en');
const input = () => document.querySelector<HTMLInputElement>('#precise-x')!;

afterEach(() => render(null, document.body));

describe('Unchanged precise pose feedback', () => {
  beforeEach(async () => {
    send.mockReset().mockReturnValue(true);
    render(<PrecisePanel pose={pose} enabled locale="en" onApply={onApply} />, document.body);
    document.querySelector<HTMLDetailsElement>('.precise-panel')!.open = true;
    input().focus();
    input().value = '10,0';
    input().dispatchEvent(new Event('input', { bubbles: true }));
    await vi.waitFor(() => {
      if (input().value !== '10,0') throw new Error('The panel has not updated yet');
    });
    document.querySelector('#precise-edit')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await vi.waitFor(() => {
      if (document.querySelector('#precise-status')!.textContent !== 'Position has not changed.')
        throw new Error('The panel has not updated yet');
    });
  });

  it('normalizes the draft after no-op submission and retains focus without a shared edit', () => {
    expect(input().value).toBe('10');
    expect(document.activeElement).toBe(input());
    expect(send).not.toHaveBeenCalled();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
