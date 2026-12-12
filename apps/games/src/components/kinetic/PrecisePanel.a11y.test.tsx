// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { poseSnapshot, type PoseChanges, type PoseValues } from '../../kinetic/precise-model.ts';
import { PrecisePanel } from './PrecisePanel.tsx';

const pose = poseSnapshot({ id: 'ball', kind: 'ball', x: 10, y: 20, a: 0 });
const apply = vi.fn<(key: string, values: PoseValues, changes: PoseChanges) => string>();
const input = () => document.querySelector<HTMLInputElement>('#precise-x')!;

afterEach(() => render(null, document.body));

describe('Invalid decimal coordinate submit', () => {
  beforeEach(async () => {
    apply.mockReset().mockReturnValue('Position change sent.');
    render(<PrecisePanel pose={pose} enabled onApply={apply} />, document.body);
    document.querySelector('summary')?.click();
    input().value = '1,2.3';
    input().dispatchEvent(new Event('input', { bubbles: true }));
    await vi.waitFor(() => {
      if (input().value !== '1,2.3') throw new Error('The panel has not updated yet');
    });
    document.querySelector('#precise-edit')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await vi.waitFor(() => {
      if (input().getAttribute('aria-invalid') !== 'true') throw new Error('The panel has not updated yet');
    });
  });

  it('focuses invalid decimal input and announces the problem', () => {
    expect(input().inputMode).toBe('decimal');
    expect(document.activeElement).toBe(input());
    expect(document.querySelector('#precise-status')?.textContent).toContain('finite number');
    expect(apply).not.toHaveBeenCalled();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Corrected decimal coordinate submit', () => {
  beforeEach(async () => {
    apply.mockReset().mockReturnValue('Position change sent.');
    render(<PrecisePanel pose={pose} enabled onApply={apply} />, document.body);
    document.querySelector('summary')?.click();
    input().value = '1,2.3';
    input().dispatchEvent(new Event('input', { bubbles: true }));
    await vi.waitFor(() => {
      if (input().value !== '1,2.3') throw new Error('The panel has not updated yet');
    });
    document.querySelector('#precise-edit')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await vi.waitFor(() => {
      if (input().getAttribute('aria-invalid') !== 'true') throw new Error('The panel has not updated yet');
    });
    input().value = '4,25';
    input().dispatchEvent(new Event('input', { bubbles: true }));
    await vi.waitFor(() => {
      if (input().getAttribute('aria-invalid') !== 'false') throw new Error('The panel has not updated yet');
    });
    document.querySelector('#precise-edit')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  });

  it('only submits corrected values', () => {
    expect(apply).toHaveBeenCalledWith(pose.key, ['4,25', '20', '0'], [true, false, false]);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
