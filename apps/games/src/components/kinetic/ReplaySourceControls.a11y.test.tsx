// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, expect, it, vi } from 'vitest';
import { ReplaySourceControls } from './ReplaySourceControls.tsx';
import { replayStudioCopy } from '../../kinetic/replay-studio-copy.ts';
import { replayCaptureText } from '../../kinetic/replay-launcher-copy.ts';

afterEach(() => render(null, document.body));

it('localizes capture and import actions with accessible restrictions', async () => {
  const onCapture = vi.fn<() => void>();
  const onRead = vi.fn<(file: File) => void>();
  const onCancel = vi.fn<() => void>();
  const props = { onCapture, onRead, onCancel, locale: 'ru-RU' };
  render(<ReplaySourceControls {...props} reason={replayCaptureText.pause} busy={false} />, document.body);
  const capture = document.querySelector<HTMLButtonElement>('#replay-capture-current')!;
  const input = document.querySelector<HTMLInputElement>('#replay-import')!;
  const help = document.querySelector('#replay-capture-help')!;
  expect(capture.textContent).toBe('Записать текущую симуляцию');
  expect(capture.disabled).toBe(true);
  expect(capture.getAttribute('aria-describedby')).toBe(help.id);
  expect(help.textContent).toContain('Поставьте симуляцию на паузу');
  expect(input.labels?.[0]?.textContent).toContain('Импортировать повтор');
  expect(input.disabled).toBe(false);
  capture.click();
  expect(onCapture).not.toHaveBeenCalled();
  await expect(document.body).toBeAccessible();
  render(<ReplaySourceControls {...props} reason="" busy />, document.body);
  expect(input.disabled).toBe(true);
  const cancel = document.querySelector<HTMLButtonElement>('#replay-cancel')!;
  expect(cancel.textContent).toBe('Отменить подготовку');
  cancel.click();
  expect(onCancel).toHaveBeenCalledOnce();
  await expect(document.body).toBeAccessible();
});

it('translates preparation feedback and Russian plurals while preserving unknown errors', () => {
  const ru = replayStudioCopy('ru-RU');
  expect(ru.parts(1)).toBe('1 деталь');
  expect(ru.parts(22)).toBe('22 детали');
  expect(ru.parts(15)).toBe('15 деталей');
  expect(ru.message('Reading replay…')).toEqual({ text: 'Чтение повтора…', lang: 'ru' });
  expect(ru.message('Future error')).toEqual({ text: 'Future error', lang: 'en' });
  expect(replayStudioCopy('pt-BR').title).toBe('Review the run');
  expect(replayStudioCopy('en').result(2, 'victory')).toBe('2 parts · Recorded goal reproduced');
});
