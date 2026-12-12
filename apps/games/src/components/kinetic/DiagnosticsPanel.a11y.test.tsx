// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DiagnosticsPanel } from './DiagnosticsPanel.tsx';

afterEach(() => render(null, document.body));
async function refuse(): Promise<void> {
  throw new Error('denied');
}
const write = vi.fn<(text: string) => Promise<void>>(async () => undefined);
const button = () => document.querySelector('button')!;

describe('Copy diagnostics control', () => {
  beforeEach(() => {
    render(<DiagnosticsPanel build={async () => 'kinetic-diagnostics=1'} write={write} locale="en" />, document.body);
  });

  it('offers the copy action without a manual copy field', () => {
    expect(button()).not.toBeNull();
    expect(document.querySelector('textarea')).toBeNull();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Copied diagnostics', () => {
  beforeEach(async () => {
    write.mockClear();
    render(<DiagnosticsPanel build={async () => 'kinetic-diagnostics=1'} write={write} locale="en" />, document.body);
    button().click();
    await vi.waitFor(() => {
      if (document.querySelector('output')?.textContent !== 'Diagnostics copied. Paste them into your report.')
        throw new Error(
          "Expected document.querySelector('output')?.textContent to be 'Diagnostics copied. Paste them into your report.'",
        );
    });
  });

  it('copies the report in one press and announces the result', () => {
    expect(write).toHaveBeenCalledWith('kinetic-diagnostics=1');
    expect(document.querySelector('textarea')).toBeNull();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Diagnostics refused by the clipboard', () => {
  beforeEach(async () => {
    render(<DiagnosticsPanel build={async () => 'commit=abc1234'} write={refuse} locale="ru" />, document.body);
    button().click();
    await vi.waitFor(() => {
      if (document.querySelector('textarea')?.value !== 'commit=abc1234')
        throw new Error("Expected document.querySelector('textarea')?.value to be 'commit=abc1234'");
    });
  });

  it('shows the report for manual copy when the clipboard refuses', () => {
    expect(document.querySelector('output')?.textContent).toBe(
      'Не удалось скопировать. Выделите текст ниже и скопируйте его.',
    );
    expect(button().textContent).toBe('Скопировать диагностику');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
