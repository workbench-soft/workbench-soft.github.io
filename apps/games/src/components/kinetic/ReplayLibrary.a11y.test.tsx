// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, expect, it, vi } from 'vitest';
import { ReplayLibrary } from './ReplayLibrary.tsx';

const entry = { id: 'replay-one', name: 'Механизм', savedAt: 1724157600000, raw: '{}' };

afterEach(() => {
  render(null, document.body);
  vi.restoreAllMocks();
});

it('announces localized storage status and exposes the replay actions in Russian', async () => {
  const onOpen = vi.fn<(replay: typeof entry) => void>();
  const onRemove = vi.fn<(id: string) => Promise<void>>().mockResolvedValue(undefined);
  const onRefresh = vi.fn<() => Promise<void>>().mockResolvedValue(undefined);
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true);
  render(
    <ReplayLibrary
      entries={[entry]}
      locale="ru-RU"
      busy={false}
      message="Replay saved on this device."
      onOpen={onOpen}
      onRemove={onRemove}
      onRefresh={onRefresh}
    />,
    document.body,
  );

  expect(document.querySelector('details')?.lang).toBe('ru');
  expect(document.querySelector('summary')?.textContent).toBe('Сохранённые повторы · 1/5');
  const status = document.querySelector<HTMLOutputElement>('#replay-storage-status');
  expect(status?.lang).toBe('ru');
  expect(status?.textContent).toBe('Повтор сохранён на этом устройстве.');
  expect(document.querySelector('time')?.textContent).toBe(new Date(entry.savedAt).toLocaleString('ru'));
  document.querySelector<HTMLButtonElement>('button[aria-label="Просмотреть Механизм"]')!.click();
  expect(onOpen).toHaveBeenCalledWith(entry);
  document.querySelector<HTMLButtonElement>('button[aria-label="Удалить Механизм"]')!.click();
  expect(confirm).toHaveBeenCalledWith('Удалить сохранённый повтор «Механизм» с этого устройства?');
  expect(onRemove).toHaveBeenCalledWith(entry.id);
  await expect(document.body).toBeAccessible();
});

it('uses English fallback and marks unknown errors as English', async () => {
  render(
    <ReplayLibrary
      entries={[]}
      locale="pt-BR"
      busy={false}
      message="Unexpected storage error."
      onOpen={vi.fn<(replay: typeof entry) => void>()}
      onRemove={vi.fn<(id: string) => Promise<void>>()}
      onRefresh={vi.fn<() => Promise<void>>()}
    />,
    document.body,
  );
  expect(document.querySelector('details')?.lang).toBe('en');
  expect(document.querySelector('#replay-empty')?.textContent).toContain('No saved replays yet.');
  const status = document.querySelector<HTMLOutputElement>('#replay-storage-status');
  expect(status?.lang).toBe('en');
  expect(status?.textContent).toBe('Unexpected storage error.');
  await expect(document.body).toBeAccessible();
});
