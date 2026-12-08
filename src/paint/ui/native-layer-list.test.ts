import { afterEach, describe, expect, it, vi } from 'vitest';
import { createLayerList } from '../engine/layer-list.js';
import { copyThumbnail } from '../engine/layer-operations.js';
import { nativeLayerFixture } from './native-layer-list-fixture';

afterEach(() => vi.unstubAllGlobals());

describe('Paint native layer list', () => {
  it('retains rows, thumbnails and keyboard focus when reordering and removing layers', () => {
    const { document, list, canvas } = nativeLayerFixture();
    const actions = { busy: () => false, select: vi.fn(), rename: vi.fn(), toggle: vi.fn(), move: vi.fn() };
    const render = createLayerList(list as unknown as HTMLElement, actions);
    const sources = [canvas(), canvas(), canvas()];
    const layers = sources.map((source, id) => ({
      id,
      name: 'Layer ' + id,
      visible: true,
      locked: false,
      canvas: source as unknown as HTMLCanvasElement,
    }));
    render(layers, 0);
    const [third, second, first] = list.children;
    const thumbnail = (row: typeof first) => row.children[1].children[0];
    first.children[1].focus();
    render([layers[1], layers[0], layers[2]], 0, true);
    expect(list.children).toEqual([third, first, second]);
    expect(document.activeElement).toBe(first.children[1]);
    expect(first.dataset.active).toBe('true');
    expect(first.children[1].attrs['aria-pressed']).toBe('true');
    expect(thumbnail(first).context.drawImage).toHaveBeenCalledTimes(2);
    expect(thumbnail(second).context.drawImage).toHaveBeenCalledOnce();
    expect(thumbnail(third).context.drawImage).toHaveBeenCalledOnce();
    render([layers[1], layers[2]], 1);
    expect(list.children).toEqual([third, second]);
    expect(document.activeElement).toBe(second.children[1]);
    expect(second.children[1].focus).toHaveBeenCalledWith({ preventScroll: true });
  });

  it('copies a thumbnail into an independent, decorative canvas', () => {
    const { canvas } = nativeLayerFixture();
    const source = canvas();
    const copy = canvas();
    const result = copyThumbnail(source as unknown as HTMLCanvasElement, () => copy as unknown as HTMLCanvasElement);
    expect(result).toBe(copy);
    expect(result).not.toBe(source);
    expect(result.width).toBe(source.width);
    expect(result.height).toBe(source.height);
    expect(copy.attrs['aria-hidden']).toBe('true');
    expect(copy.context.drawImage).toHaveBeenCalledExactlyOnceWith(source, 0, 0);
  });
});
