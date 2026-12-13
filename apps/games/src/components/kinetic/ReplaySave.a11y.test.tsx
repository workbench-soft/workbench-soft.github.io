// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ReplaySave } from './ReplaySave.tsx';
import { replayFixture } from '../../kinetic/replay-test-fixture.ts';
import type { ReplayDocument } from '../../shared/machine-replay-document.ts';

const replay = await replayFixture();
const onSave = vi.fn<(replay: ReplayDocument) => Promise<void>>().mockResolvedValue(undefined);
const save = () => document.querySelector<HTMLButtonElement>('#replay-save')!;
const exported = () => document.querySelector<HTMLButtonElement>('#replay-export')!;

afterEach(() => render(null, document.body));

describe('Russian replay save', () => {
  beforeEach(() => {
    render(<ReplaySave document={replay} busy={false} onSave={onSave} locale="ru-RU" />, document.body);
  });

  it('labels replay naming, saving and export in Russian', () => {
    expect(document.querySelector<HTMLElement>('.replay-save')?.lang).toBe('ru');
    expect(document.querySelector<HTMLInputElement>('#replay-name')!.labels?.[0]?.textContent).toBe('Название повтора');
    expect(save().textContent).toBe('Сохранить повтор');
    expect(exported().textContent).toBe('Экспортировать повтор');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Russian replay saving', () => {
  beforeEach(() => {
    onSave.mockClear();
    render(<ReplaySave document={replay} busy={false} onSave={onSave} locale="ru-RU" />, document.body);
    document.querySelector<HTMLButtonElement>('#replay-save')!.click();
    render(<ReplaySave document={replay} busy onSave={onSave} locale="ru-RU" />, document.body);
  });

  it('preserves the save action and keeps export available while busy', () => {
    expect(onSave).toHaveBeenCalledWith(replay);
    expect(save().disabled).toBe(true);
    expect(exported().disabled).toBe(false);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
