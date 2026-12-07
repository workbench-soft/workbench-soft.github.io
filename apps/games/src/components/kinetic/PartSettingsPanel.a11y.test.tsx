// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { instanceParameters } from '../../shared/machine-instance-parameters.ts';
import { PartSettingsPanel } from './PartSettingsPanel.tsx';

afterEach(() => render(null, document.body));

const input = () => document.querySelector<HTMLInputElement>('#part-setting')!;
function fill(value: string) {
  input().value = value;
  input().dispatchEvent(new Event('input', { bubbles: true }));
}
function submit() {
  document.querySelector('form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
}

describe('Accessible physical parameter input', () => {
  it('announces invalid input, retains focus and submits the corrected local decimal', async () => {
    const apply = vi.fn<(value: number) => string>().mockReturnValue('Setting change sent.');
    render(
      <PartSettingsPanel parameter={instanceParameters('gearDrive')[0]} initial={3} enabled onApply={apply} />,
      document.body,
    );
    expect(input().inputMode).toBe('decimal');
    expect(document.querySelector('#part-setting-help')?.textContent).toContain('from -6 to 6');
    fill('1,2.3');
    await vi.waitFor(() => expect(input().value).toBe('1,2.3'));
    submit();
    await vi.waitFor(() => expect(input().getAttribute('aria-invalid')).toBe('true'));
    expect(document.activeElement).toBe(input());
    expect(document.querySelector('#part-setting-status')?.textContent).toContain('finite number');
    expect(apply).not.toHaveBeenCalled();
    await expect(document.body).toBeAccessible();
    fill('3,25');
    await vi.waitFor(() => expect(input().getAttribute('aria-invalid')).toBe('false'));
    submit();
    expect(apply).toHaveBeenCalledExactlyOnceWith(3.25);
    await expect(document.body).toBeAccessible();
  });

  it('rejects fractional ticks while keeping the same input and its accessible help', async () => {
    const apply = vi.fn<(value: number) => string>().mockReturnValue('Setting change sent.');
    render(
      <PartSettingsPanel parameter={instanceParameters('adjustableTimer')[0]} initial={60} enabled onApply={apply} />,
      document.body,
    );
    expect(input().inputMode).toBe('numeric');
    fill('60,5');
    await vi.waitFor(() => expect(input().value).toBe('60,5'));
    submit();
    await vi.waitFor(() => expect(input().getAttribute('aria-invalid')).toBe('true'));
    expect(document.querySelector('#part-setting-status')?.textContent).toContain('whole number');
    expect(apply).not.toHaveBeenCalled();
    fill('90');
    await vi.waitFor(() => expect(input().getAttribute('aria-invalid')).toBe('false'));
    submit();
    expect(apply).toHaveBeenCalledExactlyOnceWith(90);
    await expect(document.body).toBeAccessible();
  });
});
