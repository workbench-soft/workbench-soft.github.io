// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ReplaySourceControls } from './ReplaySourceControls.tsx';
import { replayCaptureText } from '../../kinetic/replay-launcher-copy.ts';

const onCapture = vi.fn<() => void>();
const onCancel = vi.fn<() => void>();
const props = { onCapture, onRead: vi.fn<(file: File) => void>(), onCancel, locale: 'ru-RU' };
const capture = () => document.querySelector<HTMLButtonElement>('#replay-capture-current')!;
const input = () => document.querySelector<HTMLInputElement>('#replay-import')!;
const help = () => document.querySelector('#replay-capture-help')!;

afterEach(() => render(null, document.body));

describe('Russian replay capture restriction', () => {
  beforeEach(() => {
    onCapture.mockClear();
    render(<ReplaySourceControls {...props} reason={replayCaptureText.pause} busy={false} />, document.body);
    document.querySelector<HTMLButtonElement>('#replay-capture-current')!.click();
  });

  it('localizes capture and import actions with accessible restrictions', () => {
    expect(capture().textContent).toBe('Записать текущую симуляцию');
    expect(capture().disabled).toBe(true);
    expect(capture().getAttribute('aria-describedby')).toBe(help().id);
    expect(help().textContent).toContain('Поставьте симуляцию на паузу');
    expect(input().labels?.[0]?.textContent).toContain('Импортировать повтор');
    expect(input().disabled).toBe(false);
    expect(onCapture).not.toHaveBeenCalled();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Russian replay preparation', () => {
  beforeEach(() => {
    onCancel.mockClear();
    render(<ReplaySourceControls {...props} reason={replayCaptureText.pause} busy={false} />, document.body);
    render(<ReplaySourceControls {...props} reason="" busy />, document.body);
  });

  it('locks import and offers a localized cancel', () => {
    expect(input().disabled).toBe(true);
    expect(document.querySelector('#replay-cancel')?.textContent).toBe('Отменить подготовку');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Russian replay preparation cancel', () => {
  beforeEach(() => {
    onCancel.mockClear();
    render(<ReplaySourceControls {...props} reason="" busy />, document.body);
    document.querySelector<HTMLButtonElement>('#replay-cancel')!.click();
  });

  it('cancels the preparation once', () => {
    expect(onCancel).toHaveBeenCalledOnce();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
