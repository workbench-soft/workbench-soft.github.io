// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, expect, it, vi } from 'vitest';
import { ReplaySave } from './ReplaySave.tsx';
import { replayFixture } from '../../kinetic/replay-test-fixture.ts';
import type { ReplayDocument } from '../../shared/machine-replay-document.ts';

afterEach(() => render(null, document.body));

it('labels replay naming, saving and export in Russian and preserves the save action', async () => {
  const replay = await replayFixture();
  const onSave = vi.fn<(replay: ReplayDocument) => Promise<void>>().mockResolvedValue(undefined);
  render(<ReplaySave document={replay} busy={false} onSave={onSave} locale="ru-RU" />, document.body);
  const name = document.querySelector<HTMLInputElement>('#replay-name')!;
  const save = document.querySelector<HTMLButtonElement>('#replay-save')!;
  const exported = document.querySelector<HTMLButtonElement>('#replay-export')!;
  expect(document.querySelector<HTMLElement>('.replay-save')?.lang).toBe('ru');
  expect(name.labels?.[0]?.textContent).toBe('Название повтора');
  expect(save.textContent).toBe('Сохранить повтор');
  expect(exported.textContent).toBe('Экспортировать повтор');
  save.click();
  expect(onSave).toHaveBeenCalledWith(replay);
  render(<ReplaySave document={replay} busy onSave={onSave} locale="ru-RU" />, document.body);
  expect(save.disabled).toBe(true);
  expect(exported.disabled).toBe(false);
  await expect(document.body).toBeAccessible();
});
