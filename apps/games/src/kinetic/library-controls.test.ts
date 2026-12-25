// @vitest-environment jsdom
import { h, render, type ComponentProps } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PartTile } from '../components/kinetic/PartTile.tsx';
import { beginPartDrag } from './library-drop.ts';
import { closeCompactPanels } from './panel-ui.ts';
import { libraryRows } from './library-model.ts';
import type { Kind } from '../shared/machine.ts';

vi.mock('./library-drop.ts', () => ({ beginPartDrag: vi.fn<() => boolean>(() => true) }));
vi.mock('./panel-ui.ts', () => ({ closeCompactPanels: vi.fn<() => void>() }));

const row = libraryRows([], -1).find((item) => item.kind === 'ball')!;
const onSelect = vi.fn<(kind: Kind) => void>();
const tile = { row, canEdit: true, visible: true, selected: true, favorite: false, onSelect, onFavorite: () => {} };
const show = (blocked: Partial<ComponentProps<typeof PartTile>>) =>
  render(h('main', null, h('h1', null, 'Parts'), h(PartTile, { ...tile, ...blocked })), document.body);
const part = () => document.querySelector<HTMLButtonElement>('button.part')!;
let drag: Event;

/** A click or a drag that started before the part was blocked can still arrive. */
const arriveLate = () => {
  part().dispatchEvent(new MouseEvent('click', { bubbles: true }));
  drag = new Event('dragstart', { bubbles: true, cancelable: true });
  part().dispatchEvent(drag);
};
const placed = () => [onSelect, closeCompactPanels, beginPartDrag].map((spy) => vi.mocked(spy).mock.calls.length);

afterEach(() => {
  render(null, document.body);
  vi.clearAllMocks();
});

describe('Part that the mission does not allow', () => {
  beforeEach(() => {
    show({ row: { ...row, allowed: false, available: 1 } });
    arriveLate();
  });

  it('stays inspectable and refuses a late click or drag', () => {
    expect([part().draggable, drag.defaultPrevented]).toEqual([false, true]);
    expect(placed()).toEqual([0, 0, 0]);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Part that is used up', () => {
  beforeEach(() => {
    show({ row: { ...row, available: 0 } });
    arriveLate();
  });

  it('stays inspectable and refuses a late click or drag', () => {
    expect([part().draggable, drag.defaultPrevented]).toEqual([false, true]);
    expect(placed()).toEqual([0, 0, 0]);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Part in a room the person can only watch', () => {
  beforeEach(() => {
    show({ canEdit: false });
    arriveLate();
  });

  it('stays inspectable and refuses a late click or drag', () => {
    expect([part().draggable, drag.defaultPrevented]).toEqual([false, true]);
    expect(placed()).toEqual([0, 0, 0]);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Part hidden by a filter', () => {
  beforeEach(() => {
    show({ visible: false });
    arriveLate();
  });

  it('refuses a late click or drag', () => {
    expect([part().draggable, drag.defaultPrevented]).toEqual([false, true]);
    expect(placed()).toEqual([0, 0, 0]);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
