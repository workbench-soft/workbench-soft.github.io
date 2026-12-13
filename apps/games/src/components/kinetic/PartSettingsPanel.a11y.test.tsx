// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { instanceParameters } from '../../shared/machine-instance-parameters.ts';
import { PartSettingsPanel } from './PartSettingsPanel.tsx';

const apply = vi.fn<(value: number) => string>();
const gearDrive = instanceParameters('gearDrive')[0];
const input = () => document.querySelector<HTMLInputElement>('#part-setting')!;
const panel = () => <PartSettingsPanel parameter={gearDrive} initial={3} enabled onApply={apply} />;

afterEach(() => render(null, document.body));

describe('Accessible physical parameter input', () => {
  beforeEach(() => {
    apply.mockReset().mockReturnValue('Setting change sent.');
    render(panel(), document.body);
  });

  it('offers a decimal keyboard with the allowed range', () => {
    expect(input().inputMode).toBe('decimal');
    expect(document.querySelector('#part-setting-help')?.textContent).toContain('from -6 to 6');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Invalid physical parameter submit', () => {
  beforeEach(async () => {
    apply.mockReset().mockReturnValue('Setting change sent.');
    render(panel(), document.body);
    input().value = '1,2.3';
    input().dispatchEvent(new Event('input', { bubbles: true }));
    await vi.waitFor(() => {
      if (input().value !== '1,2.3') throw new Error('The panel has not updated yet');
    });
    document.querySelector('form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await vi.waitFor(() => {
      if (input().getAttribute('aria-invalid') !== 'true') throw new Error('The panel has not updated yet');
    });
  });

  it('announces invalid input and retains focus', () => {
    expect(document.activeElement).toBe(input());
    expect(document.querySelector('#part-setting-status')?.textContent).toContain('finite number');
    expect(apply).not.toHaveBeenCalled();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Corrected physical parameter submit', () => {
  beforeEach(async () => {
    apply.mockReset().mockReturnValue('Setting change sent.');
    render(panel(), document.body);
    input().value = '1,2.3';
    input().dispatchEvent(new Event('input', { bubbles: true }));
    await vi.waitFor(() => {
      if (input().value !== '1,2.3') throw new Error('The panel has not updated yet');
    });
    document.querySelector('form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await vi.waitFor(() => {
      if (input().getAttribute('aria-invalid') !== 'true') throw new Error('The panel has not updated yet');
    });
    input().value = '3,25';
    input().dispatchEvent(new Event('input', { bubbles: true }));
    await vi.waitFor(() => {
      if (input().getAttribute('aria-invalid') !== 'false') throw new Error('The panel has not updated yet');
    });
    document.querySelector('form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  });

  it('submits the corrected local decimal', () => {
    expect(apply).toHaveBeenCalledExactlyOnceWith(3.25);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
