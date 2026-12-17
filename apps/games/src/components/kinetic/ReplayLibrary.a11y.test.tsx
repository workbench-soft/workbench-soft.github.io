// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ReplayLibrary } from './ReplayLibrary.tsx';

const entry = { id: 'replay-one', name: 'Механизм', savedAt: 1724157600000, raw: '{}' };
const onOpen = vi.fn<(replay: typeof entry) => void>();
const onRemove = vi.fn<(id: string) => Promise<void>>().mockResolvedValue(undefined);
const onRefresh = vi.fn<() => Promise<void>>().mockResolvedValue(undefined);
const confirm = vi.fn<(message?: string) => boolean>();
const russian = () => (
  <ReplayLibrary
    entries={[entry]}
    locale="ru-RU"
    busy={false}
    message="Replay saved on this device."
    onOpen={onOpen}
    onRemove={onRemove}
    onRefresh={onRefresh}
  />
);
const status = () => document.querySelector<HTMLOutputElement>('#replay-storage-status');

afterEach(() => {
  render(null, document.body);
  vi.restoreAllMocks();
});

describe('Russian replay library', () => {
  beforeEach(() => {
    render(russian(), document.body);
  });

  it('announces localized storage status in Russian', () => {
    expect(document.querySelector('details')?.lang).toBe('ru');
    expect(document.querySelector('summary')?.textContent).toBe('Сохранённые повторы · 1/5');
    expect(status()?.lang).toBe('ru');
    expect(status()?.textContent).toBe('Повтор сохранён на этом устройстве.');
    expect(document.querySelector('time')?.textContent).toBe(new Date(entry.savedAt).toLocaleString('ru'));
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Russian replay library open', () => {
  beforeEach(() => {
    onOpen.mockClear();
    render(russian(), document.body);
    document.querySelector<HTMLButtonElement>('button[aria-label="Просмотреть Механизм"]')!.click();
  });

  it('opens the replay', () => {
    expect(onOpen).toHaveBeenCalledWith(entry);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Russian replay library remove', () => {
  beforeEach(() => {
    onRemove.mockClear();
    confirm.mockClear().mockReturnValue(true);
    vi.spyOn(window, 'confirm').mockImplementation(confirm);
    render(russian(), document.body);
    document.querySelector<HTMLButtonElement>('button[aria-label="Удалить Механизм"]')!.click();
  });

  it('confirms in Russian and removes the replay', () => {
    expect(confirm).toHaveBeenCalledWith('Удалить сохранённый повтор «Механизм» с этого устройства?');
    expect(onRemove).toHaveBeenCalledWith(entry.id);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
