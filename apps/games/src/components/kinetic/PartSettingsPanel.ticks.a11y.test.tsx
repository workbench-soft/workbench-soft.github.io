// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { instanceParameters } from '../../shared/machine-instance-parameters.ts';
import { PartSettingsPanel } from './PartSettingsPanel.tsx';

const apply = vi.fn<(value: number) => string>();
const timer = instanceParameters('adjustableTimer')[0];
const input = () => document.querySelector<HTMLInputElement>('#part-setting')!;
const panel = () => <PartSettingsPanel parameter={timer} initial={60} enabled onApply={apply} />;

afterEach(() => render(null, document.body));

describe('Fractional tick submit', () => {
  beforeEach(async () => {
    apply.mockReset().mockReturnValue('Setting change sent.');
    render(panel(), document.body);
    input().value = '60,5';
    input().dispatchEvent(new Event('input', { bubbles: true }));
    await vi.waitFor(() => {
      if (input().value !== '60,5') throw new Error('The panel has not updated yet');
    });
    document.querySelector('form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await vi.waitFor(() => {
      if (input().getAttribute('aria-invalid') !== 'true') throw new Error('The panel has not updated yet');
    });
  });

  it('rejects fractional ticks in a numeric input', () => {
    expect(input().inputMode).toBe('numeric');
    expect(document.querySelector('#part-setting-status')?.textContent).toContain('whole number');
    expect(apply).not.toHaveBeenCalled();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Whole tick submit after a fractional one', () => {
  beforeEach(async () => {
    apply.mockReset().mockReturnValue('Setting change sent.');
    render(panel(), document.body);
    input().value = '60,5';
    input().dispatchEvent(new Event('input', { bubbles: true }));
    await vi.waitFor(() => {
      if (input().value !== '60,5') throw new Error('The panel has not updated yet');
    });
    document.querySelector('form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await vi.waitFor(() => {
      if (input().getAttribute('aria-invalid') !== 'true') throw new Error('The panel has not updated yet');
    });
    input().value = '90';
    input().dispatchEvent(new Event('input', { bubbles: true }));
    await vi.waitFor(() => {
      if (input().getAttribute('aria-invalid') !== 'false') throw new Error('The panel has not updated yet');
    });
    document.querySelector('form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  });

  it('keeps the same input and submits the whole number', () => {
    expect(apply).toHaveBeenCalledExactlyOnceWith(90);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
