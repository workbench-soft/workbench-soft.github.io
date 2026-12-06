import { describe, expect, it, vi } from 'vitest';
import { runPointTool } from './engine/point-tool';
import type { FillSettings } from './engine/point-tool-types';

function fixture() {
  const layer = { id: 1 };
  const state = { layers: [layer] };
  const bounds = { x: 2, y: 3, w: 1, h: 1 };
  const before = new Uint8ClampedArray([0, 0, 0, 255]);
  const after = new Uint8ClampedArray([255, 0, 0, 255]);
  const mask = new Uint8ClampedArray([0, 0, 0, 128]);
  const settings: FillSettings = { tolerance: 12, contiguous: true, color: '#ff0000', opacity: 0.5, selection: bounds };
  const ports = {
    sample: vi.fn(() => before),
    sampledColor: vi.fn(() => '#000000' as string | null),
    setColor: vi.fn(),
    say: vi.fn(),
    canEdit: vi.fn(() => true),
    pixels: vi.fn(() => before),
    settings: () => settings,
    selection: vi.fn(() => mask),
    fill: vi.fn(() => ({ bounds, pixels: after })),
    activeLayer: () => layer,
    prepare: vi.fn(() => state),
    clearText: vi.fn(),
    clearStroke: vi.fn(),
    draw: vi.fn(),
    composite: vi.fn(),
    originalPixels: vi.fn(() => before),
    currentPixels: vi.fn(() => after),
    restoreLayer: vi.fn(),
    renderDocument: vi.fn(),
    remember: vi.fn(),
    renderLayers: vi.fn(),
    publish: vi.fn(),
  };
  return { ports, layer, state, bounds, before, after, mask, settings };
}
const input = { tool: 'fill', x: 2.9, y: 3.1, width: 10, height: 10 };

describe('Paint point tool transactions', () => {
  it('samples the visible composite without creating an edit, including on a locked layer', () => {
    const f = fixture();
    f.ports.canEdit.mockReturnValue(false);
    runPointTool({ ...input, tool: 'eyedropper' }, f.ports);
    expect(f.ports.sample).toHaveBeenCalledWith(2, 3);
    expect(f.ports.setColor).toHaveBeenCalledWith('#000000');
    expect(f.ports.prepare).not.toHaveBeenCalled();
    f.ports.sampledColor.mockReturnValue(null);
    runPointTool({ ...input, tool: 'eyedropper' }, f.ports);
    expect(f.ports.setColor).toHaveBeenCalledOnce();
    expect(f.ports.say).toHaveBeenLastCalledWith('Transparent pixel. Choose a visible color.');
  });

  it('preserves fill settings, selection coverage and history/publication ordering', () => {
    const f = fixture();
    runPointTool(input, f.ports);
    expect(f.ports.fill).toHaveBeenCalledWith(f.before, 10, 10, 2, 3, 12, true, '#ff0000', f.bounds, f.mask);
    expect(f.ports.composite).toHaveBeenCalledWith(f.layer, 0.5, f.bounds);
    expect(f.ports.clearStroke).toHaveBeenCalledTimes(2);
    expect(f.ports.remember).toHaveBeenCalledWith(f.state);
    expect(f.ports.publish).toHaveBeenCalledWith(f.state, f.bounds);
    expect(f.ports.prepare.mock.invocationCallOrder[0]).toBeLessThan(f.ports.draw.mock.invocationCallOrder[0]);
    expect(f.ports.currentPixels.mock.invocationCallOrder[0]).toBeLessThan(
      f.ports.remember.mock.invocationCallOrder[0],
    );
    expect(f.ports.remember.mock.invocationCallOrder[0]).toBeLessThan(f.ports.publish.mock.invocationCallOrder[0]);
  });

  it('restores the exact original layer after a no-op fill without undo or collaboration entries', () => {
    const f = fixture();
    f.ports.currentPixels.mockReturnValue(f.before.slice());
    runPointTool(input, f.ports);
    expect(f.ports.restoreLayer).toHaveBeenCalledWith(f.layer);
    expect(f.ports.renderDocument).toHaveBeenCalledWith(f.bounds);
    expect(f.ports.remember).not.toHaveBeenCalled();
    expect(f.ports.publish).not.toHaveBeenCalled();
  });

  it('rejects locked fills and skips editing at zero opacity', () => {
    const f = fixture();
    f.ports.canEdit.mockReturnValue(false);
    runPointTool(input, f.ports);
    expect(f.ports.pixels).not.toHaveBeenCalled();
    f.ports.canEdit.mockReturnValue(true);
    f.settings.opacity = 0;
    f.settings.selection = null;
    runPointTool(input, f.ports);
    expect(f.ports.selection).not.toHaveBeenCalled();
    expect(f.ports.prepare).not.toHaveBeenCalled();
  });

  it.each([-1, 10, Number.NaN, Infinity])('rejects an invalid point before reading pixels: %s', (x) => {
    const f = fixture();
    runPointTool({ ...input, x }, f.ports);
    expect(f.ports.pixels).not.toHaveBeenCalled();
    expect(f.ports.prepare).not.toHaveBeenCalled();
  });
});
