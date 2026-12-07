// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { applyPrecisePose } from '../../kinetic/precise-submit.ts';
import { poseSnapshot } from '../../kinetic/precise-model.ts';
import type { Part } from '../../shared/machine.ts';
import { PrecisePanel } from './PrecisePanel.tsx';

afterEach(() => render(null, document.body));

describe('Unchanged precise pose feedback', () => {
  it('normalizes the draft after no-op submission and retains focus without a shared edit', async () => {
    const part: Part = { id: 'ball', kind: 'ball', x: 10, y: 20, a: 0 };
    const state = {
      design: { parts: [part], links: [] },
      selected: part.id,
      selectedIds: new Set([part.id]),
      connected: true,
      running: false,
      phase: 'edit' as const,
      member: undefined,
      send: vi.fn<(value: object) => boolean>().mockReturnValue(true),
    };
    const pose = poseSnapshot(part);
    render(
      <PrecisePanel
        pose={pose}
        enabled
        locale="en"
        onApply={(key, values, changes) => applyPrecisePose(state, key, values, changes, 'en')}
      />,
      document.body,
    );
    document.querySelector<HTMLDetailsElement>('.precise-panel')!.open = true;
    const input = document.querySelector<HTMLInputElement>('#precise-x')!;
    const status = document.querySelector('#precise-status')!;
    input.focus();
    input.value = '10,0';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await vi.waitFor(() => expect(input.value).toBe('10,0'));
    document.querySelector('#precise-edit')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await vi.waitFor(() => expect(status.textContent).toBe('Position has not changed.'));
    expect(input.value).toBe('10');
    expect(document.activeElement).toBe(input);
    expect(state.send).not.toHaveBeenCalled();
    await expect(document.body).toBeAccessible();
  });
});
