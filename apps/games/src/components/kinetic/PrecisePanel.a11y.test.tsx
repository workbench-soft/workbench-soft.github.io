// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { poseSnapshot, type PoseChanges, type PoseValues } from '../../kinetic/precise-model.ts';
import { PrecisePanel } from './PrecisePanel.tsx';

const pose = poseSnapshot({ id: 'ball', kind: 'ball', x: 10, y: 20, a: 0 });
const input = () => document.querySelector<HTMLInputElement>('#precise-x')!;
function fill(value: string) {
  input().value = value;
  input().dispatchEvent(new Event('input', { bubbles: true }));
}
function submit() {
  document.querySelector('#precise-edit')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
}

afterEach(() => render(null, document.body));

describe('Accessible decimal coordinate input', () => {
  it('focuses invalid input, announces the problem and only submits corrected values', async () => {
    const apply = vi.fn<(key: string, values: PoseValues, changes: PoseChanges) => string>();
    apply.mockReturnValue('Position change sent.');
    render(<PrecisePanel pose={pose} enabled onApply={apply} />, document.body);
    document.querySelector('summary')?.click();
    expect(input().inputMode).toBe('decimal');
    fill('1,2.3');
    await vi.waitFor(() => expect(input().value).toBe('1,2.3'));
    submit();
    await vi.waitFor(() => expect(input().getAttribute('aria-invalid')).toBe('true'));
    expect(document.activeElement).toBe(input());
    expect(document.querySelector('#precise-status')?.textContent).toContain('finite number');
    expect(apply).not.toHaveBeenCalled();
    await expect(document.body).toBeAccessible();
    fill('4,25');
    await vi.waitFor(() => expect(input().getAttribute('aria-invalid')).toBe('false'));
    submit();
    expect(apply).toHaveBeenCalledWith(pose.key, ['4,25', '20', '0'], [true, false, false]);
    await expect(document.body).toBeAccessible();
  });
});
