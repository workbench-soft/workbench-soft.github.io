// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DiagnosticsPanel } from './DiagnosticsPanel.tsx';

afterEach(() => render(null, document.body));
async function refuse(): Promise<void> {
  throw new Error('denied');
}
const button = () => document.querySelector('button')!;

describe('Copy diagnostics', () => {
  it('copies the report in one press and announces the result', async () => {
    const write = vi.fn<(text: string) => Promise<void>>(async () => undefined);
    render(<DiagnosticsPanel build={async () => 'kinetic-diagnostics=1'} write={write} locale="en" />, document.body);
    await expect(document.body).toBeAccessible();
    button().click();
    await vi.waitFor(() =>
      expect(document.querySelector('output')?.textContent).toBe('Diagnostics copied. Paste them into your report.'),
    );
    expect(write).toHaveBeenCalledWith('kinetic-diagnostics=1');
    expect(document.querySelector('textarea')).toBeNull();
  });

  it('shows the report for manual copy when the clipboard refuses', async () => {
    render(<DiagnosticsPanel build={async () => 'commit=abc1234'} write={refuse} locale="ru" />, document.body);
    button().click();
    await vi.waitFor(() => expect(document.querySelector('textarea')?.value).toBe('commit=abc1234'));
    expect(document.querySelector('output')?.textContent).toBe(
      'Не удалось скопировать. Выделите текст ниже и скопируйте его.',
    );
    expect(button().textContent).toBe('Скопировать диагностику');
    await expect(document.body).toBeAccessible();
  });
});
