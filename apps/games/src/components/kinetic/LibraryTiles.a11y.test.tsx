// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it } from 'vitest';
import { libraryRows } from '../../kinetic/library-model.ts';
import type { Kind } from '../../shared/machine.ts';
import { LibraryTiles } from './LibraryTiles.tsx';

const rows = libraryRows([], -1).filter((row) => ['ball', 'beam', 'sensor'].includes(row.kind));
const all = new Set(rows.map((row) => row.kind));
const group = (family: string) => document.querySelector<HTMLDetailsElement>(`[data-family="${family}"]`)!;
const mount = (visibleKinds: ReadonlySet<Kind> = all, revealKey = '') =>
  render(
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
    />,
    document.body,
  );

afterEach(() => render(null, document.body));

describe('Parts library accordion', () => {
  it('retains disclosure and tile identity on ordinary renders, reopening matching groups on search', () => {
    mount();
    const ball = document.querySelector('[data-kind="ball"]');
    const balls = group('Balls');
    expect(balls.open).toBe(true);
    balls.open = false;
    mount();
    expect(balls.open).toBe(false);
    mount(new Set(['ball']), 'brass');
    expect(balls.open).toBe(true);
    expect(group('Electricity').hidden).toBe(true);
    expect(document.querySelector('[data-kind="ball"]')).toBe(ball);
    expect(group('Balls')).toBe(balls);
  });

  it('expands and collapses groups with accessible native controls', async () => {
    mount();
    const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('.library-accordion-actions button'));
    buttons[1]!.click();
    expect(group('Balls').open).toBe(false);
    expect(group('Planks & tracks').open).toBe(false);
    await expect(document.body).toBeAccessible();
    buttons[0]!.click();
    expect(group('Electricity').open).toBe(true);
    await expect(document.body).toBeAccessible();
  });
});
