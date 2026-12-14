// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { PartTile } from '../components/kinetic/PartTile.tsx';
import { PartLibraryInfo } from '../components/kinetic/PartLibraryInfo.tsx';
import { beginPartDrag } from './library-drop.ts';
import { closeCompactPanels } from './panel-ui.ts';
import { libraryElements } from './library-vnode-test-support.ts';
import { libraryRows } from './library-model.ts';
import type { Kind } from '../shared/machine.ts';

vi.mock('./library-drop.ts', () => ({ beginPartDrag: vi.fn<typeof beginPartDrag>(() => true) }));
vi.mock('./panel-ui.ts', () => ({ closeCompactPanels: vi.fn<typeof closeCompactPanels>() }));
const row = libraryRows([], -1).find((item) => item.kind === 'ball')!;

afterEach(() => render(null, document.body));

describe('Part library accessible native controls', () => {
  it('keeps disabled or hidden parts inspectable without allowing stale click or drag callbacks to place them', () => {
    const onSelect = vi.fn<(kind: Kind) => void>();
    const onFavorite = vi.fn<(kind: Kind) => void>();
    for (const blocked of [
      { row: { ...row, allowed: false, available: 1 } },
      { row: { ...row, available: 0 } },
      { canEdit: false },
      { visible: false },
    ]) {
      const node = PartTile({
        row,
        canEdit: true,
        visible: true,
        selected: true,
        favorite: false,
        onSelect,
        onFavorite,
        ...blocked,
      });
      const button = libraryElements(node).find((item) => item.type === 'button')!;
      expect(button.props.draggable).toBe(false);
      (button.props.onClick as () => void)();
      const preventDefault = vi.fn<() => void>();
      (button.props.onDragStart as (event: object) => void)({ preventDefault, dataTransfer: null });
      expect(preventDefault).toHaveBeenCalledOnce();
    }
    expect(onSelect).not.toHaveBeenCalled();
    expect(closeCompactPanels).not.toHaveBeenCalled();
    expect(beginPartDrag).not.toHaveBeenCalled();
  });

  it('describes the default size and purpose, and opens About with a keyboard-ready disclosure and favorite', async () => {
    const onFavorite = vi.fn<(kind: Kind) => void>();
    render(<PartLibraryInfo kind="ball" favorite={true} onFavorite={onFavorite} />, document.body);
    expect(document.querySelector('#part-size-ball')?.textContent).toBe('44 × 44 px');
    expect(document.querySelector('#part-purpose-ball')?.textContent).toContain('rolls');
    const trigger = document.querySelector<HTMLButtonElement>('.part-about-trigger')!;
    expect(trigger.tagName).toBe('BUTTON');
    expect(trigger.getAttribute('aria-label')).toBe('About Brass ball');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    await act(() => trigger.click());
    expect(document.querySelector('.part-about-panel')).not.toBeNull();
    const favorite = document.querySelector<HTMLButtonElement>('.part-about-panel .part-favorite')!;
    expect(favorite.getAttribute('aria-label')).toBe('Favorite Brass ball');
    expect(favorite.getAttribute('aria-pressed')).toBe('true');
    await act(() => favorite.click());
    expect(onFavorite).toHaveBeenCalledExactlyOnceWith('ball');
  });
});
