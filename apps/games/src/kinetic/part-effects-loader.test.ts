import { expect, it, vi } from 'vitest';
import { lazyEffects } from './part-effects-loader.ts';
import type { EditorState } from './state.ts';

const state = () => ({ invalidate: vi.fn<() => void>() }) as unknown as EditorState;

it('loads the effects once, asks for a new frame and then paints them', async () => {
  const s = state();
  const paint = vi.fn<(s: EditorState) => void>();
  const fetch = vi.fn<() => Promise<typeof paint>>(() => Promise.resolve(paint));
  const effects = lazyEffects(fetch);
  effects(s);
  effects(s);
  await Promise.resolve();
  await vi.waitFor(() => expect(s.invalidate).toHaveBeenCalledTimes(1));
  expect(paint).not.toHaveBeenCalled();
  effects(s);
  expect(paint).toHaveBeenCalledWith(s);
  expect(fetch).toHaveBeenCalledTimes(1);
});

it('keeps drawing parts when the effects fail to load', async () => {
  const s = state();
  const effects = lazyEffects(() => Promise.reject(Error('offline')));
  effects(s);
  await new Promise((resolve) => setTimeout(resolve));
  expect(() => effects(s)).not.toThrow();
  expect(s.invalidate).not.toHaveBeenCalled();
});
