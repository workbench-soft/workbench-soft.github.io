// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'preact';
import type { Kind } from '../../shared/machine.ts';
import type { LibraryRow } from '../../kinetic/library-model.ts';
import { usePartPreferences } from '../../kinetic/use-part-preferences.ts';
import { LibraryTiles } from './LibraryTiles.tsx';

const names = vi.hoisted(() => ({ calls: [] as string[] }));
vi.mock('../../kinetic/part-name.ts', async (actual) => {
  const real = await actual<typeof import('../../kinetic/part-name.ts')>();
  return { ...real, partName: (kind: Kind, locale?: string) => (names.calls.push(kind), real.partName(kind, locale)) };
});

afterEach(() => render(null, document.body));
const kinds: Kind[] = ['ball', 'plank', 'domino'];
const rows = (): LibraryRow[] => kinds.map((kind) => ({ kind, allowed: true, available: 2, label: '2 left' }));
const noop = () => {};

function tiles(visible: Kind[]) {
  render(
    <LibraryTiles
      rows={rows()}
      visibleKinds={new Set(visible)}
      compact={false}
      selected={null}
      favorites={[]}
      canEdit={true}
      onSelect={noop}
      onFavorite={noop}
    />,
    document.body,
  );
}

describe('library tiles on a search keystroke', () => {
  beforeEach(() => {
    tiles(kinds);
    names.calls.length = 0;
    tiles(['ball', 'plank']);
  });

  it('render only the tiles whose state changed', () => {
    expect(new Set(names.calls)).toEqual(new Set(['domino']));
    expect(document.querySelector<HTMLElement>('[data-kind="domino"]')?.hidden).toBe(true);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('part preferences across renders', () => {
  let seen: ReturnType<typeof usePartPreferences>[] = [];
  const Probe = ({ n }: { n: number }) => {
    seen.push(usePartPreferences(noop));
    return <p>{n}</p>;
  };

  beforeEach(() => {
    seen = [];
    render(<Probe n={1} />, document.body);
    render(<Probe n={2} />, document.body);
  });

  it('keep their callbacks', () => {
    expect(seen).toHaveLength(2);
    expect(seen[1].remember).toBe(seen[0].remember);
    expect(seen[1].favorite).toBe(seen[0].favorite);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
