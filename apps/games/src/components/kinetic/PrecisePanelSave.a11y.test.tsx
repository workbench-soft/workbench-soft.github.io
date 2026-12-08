// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { poseSnapshot, type PoseChanges, type PoseValues } from '../../kinetic/precise-model.ts';
import { preciseCopy } from '../../kinetic/precise-copy.ts';
import { PrecisePanel } from './PrecisePanel.tsx';

const pose = poseSnapshot({ id: 'ball', kind: 'ball', x: 10, y: 20, a: 0 });
const copy = preciseCopy('ru');
afterEach(() => render(null, document.body));

describe('Precise pose while saving', () => {
  it('blocks repeated submissions and restores Apply with the draft and focus intact', async () => {
    const apply = vi.fn<(key: string, values: PoseValues, changes: PoseChanges) => string>();
    apply.mockReturnValue(copy.sent);
    render(<PrecisePanel pose={pose} enabled locale="ru" onApply={apply} />, document.body);
    document.querySelector<HTMLDetailsElement>('.precise-panel')!.open = true;
    const field = document.querySelector<HTMLInputElement>('#precise-x')!;
    const button = document.querySelector<HTMLButtonElement>('#apply-pose')!;
    field.focus();
    field.value = '12,5';
    field.dispatchEvent(new Event('input', { bubbles: true }));
    await vi.waitFor(() => expect(field.value).toBe('12,5'));
    render(<PrecisePanel pose={pose} enabled locale="ru" saveBlocked={copy.saving} onApply={apply} />, document.body);
    expect(button.disabled).toBe(true);
    expect(button.getAttribute('aria-describedby')).toBe('precise-save-status');
    expect(document.querySelector('#precise-save-status')?.textContent).toBe(copy.saving);
    expect(field.disabled).toBe(false);
    expect(document.activeElement).toBe(field);
    document.querySelector('#precise-edit')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    expect(apply).not.toHaveBeenCalled();
    await expect(document.body).toBeAccessible();
    render(<PrecisePanel pose={pose} enabled locale="ru" onApply={apply} />, document.body);
    expect(button.disabled).toBe(false);
    expect(field.value).toBe('12,5');
    expect(document.activeElement).toBe(field);
    button.click();
    expect(apply).toHaveBeenCalledExactlyOnceWith(pose.key, ['12,5', '20', '0'], [true, false, false]);
    await expect(document.body).toBeAccessible();
  });
});
