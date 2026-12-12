// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { libraryRows } from '../../kinetic/library-model.ts';
import type { Kind } from '../../shared/machine.ts';
import { LibraryTiles } from './LibraryTiles.tsx';

const rows = libraryRows([], -1).filter((row) => ['ball', 'beam', 'sensor'].includes(row.kind));
const all = new Set(rows.map((row) => row.kind));
const group = (family: string) => document.querySelector<HTMLDetailsElement>(`[data-family="${family}"]`)!;
const tiles = (visibleKinds: ReadonlySet<Kind> = all, revealKey = '') => (
  <LibraryTiles
    rows={rows}
    visibleKinds={visibleKinds}
    compact={false}
    grouped
    revealKey={revealKey}
    selected={null}
    favorites={[]}
    canEdit
    onSelect={() => {}}
    onFavorite={() => {}}
  />
);
let ball: Element | null = null;
let balls: HTMLDetailsElement | null = null;
let initiallyOpen = false;
let openAfterRender = true;

afterEach(() => render(null, document.body));

describe('Parts library accordion search', () => {
  beforeEach(() => {
    render(tiles(), document.body);
    ball = document.querySelector('[data-kind="ball"]');
    balls = document.querySelector<HTMLDetailsElement>('[data-family="balls"]')!;
    initiallyOpen = balls.open;
    balls.open = false;
    render(tiles(), document.body);
    openAfterRender = balls.open;
    render(tiles(new Set(['ball']), 'brass'), document.body);
  });

  it('retains disclosure and tile identity on ordinary renders, reopening matching groups on search', () => {
    expect(initiallyOpen).toBe(true);
    expect(openAfterRender).toBe(false);
    expect(balls!.open).toBe(true);
    expect(group('electricity').hidden).toBe(true);
    expect(document.querySelector('[data-kind="ball"]')).toBe(ball);
    expect(group('balls')).toBe(balls);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Parts library collapse all', () => {
  beforeEach(() => {
    render(tiles(), document.body);
    document.querySelectorAll<HTMLButtonElement>('.library-accordion-actions button')[1]!.click();
  });

  it('collapses groups with accessible native controls', () => {
    expect(group('balls').open).toBe(false);
    expect(group('planks').open).toBe(false);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Parts library expand all', () => {
  beforeEach(() => {
    render(tiles(), document.body);
    document.querySelectorAll<HTMLButtonElement>('.library-accordion-actions button')[1]!.click();
    document.querySelectorAll<HTMLButtonElement>('.library-accordion-actions button')[0]!.click();
  });

  it('expands groups with accessible native controls', () => {
    expect(group('electricity').open).toBe(true);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
