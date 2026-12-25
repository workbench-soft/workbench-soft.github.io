// @vitest-environment jsdom
import { h, render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PartTile } from '../components/kinetic/PartTile.tsx';
import { openAbout, opener } from '../components/kinetic/part-about-portal-fixture.tsx';
import { libraryRows } from './library-model.ts';
import type { Kind } from '../shared/machine.ts';

const row = libraryRows([], -1).find((item) => item.kind === 'ball')!;
const onFavorite = vi.fn<(kind: Kind) => void>();
const tile = h(PartTile, {
  row,
  canEdit: true,
  visible: true,
  selected: true,
  favorite: true,
  onSelect: () => {},
  onFavorite,
});
const text = (selector: string) => document.querySelector(selector)?.textContent;
const part = () => document.querySelector<HTMLButtonElement>('button.part')!;
const favorite = () => document.querySelector<HTMLButtonElement>('#part-about-ball .part-favorite')!;

beforeEach(() => onFavorite.mockClear());
afterEach(() => render(null, document.body));

describe('Part tile', () => {
  beforeEach(() => {
    render(tile, document.body);
  });

  it('describes the real default size and purpose', () => {
    expect(part().getAttribute('aria-pressed')).toBe('true');
    expect(part().getAttribute('aria-describedby')).toBe('part-purpose-ball part-material-ball');
    expect(part().disabled).toBe(false);
    expect(part().getAttribute('aria-label')).toBeNull();
    expect([text('button.part span'), text('button.part [data-stock]')]).toEqual(['Brass ball', 'Payload']);
    expect(text('#part-size-ball')).toBe('44 × 44 px');
    expect(text('#part-purpose-ball')).toContain('rolls');
    expect(opener().getAttribute('aria-label')).toBe('About Brass ball');
    expect(opener().getAttribute('aria-expanded')).toBe('false');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Part tile with its About window open', () => {
  beforeEach(async () => {
    render(tile, document.body);
    await openAbout();
    await act(() => favorite().click());
  });

  it('has a named favorite button that works', () => {
    expect(opener().getAttribute('aria-expanded')).toBe('true');
    expect(text('#part-about-ball #part-size-ball')).toBe('44 × 44 px');
    expect(favorite().type).toBe('button');
    expect(favorite().getAttribute('aria-label')).toBe('Favorite Brass ball');
    expect(favorite().getAttribute('aria-pressed')).toBe('true');
    expect(onFavorite).toHaveBeenCalledExactlyOnceWith('ball');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Part tile after Escape in its About window', () => {
  beforeEach(async () => {
    render(tile, document.body);
    opener().focus();
    await openAbout();
    await act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
  });

  it('closes the window and restores focus', () => {
    expect(document.querySelector('#part-about-ball')).toBeNull();
    expect(document.activeElement).toBe(opener());
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
