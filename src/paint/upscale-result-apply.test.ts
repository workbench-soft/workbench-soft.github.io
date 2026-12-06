import { describe, expect, it } from 'vitest';
import { applyUpscaleResult } from './engine/upscale-result-apply';
import { applyFixture, resultCanvas } from './upscale-result-command-fixture';

describe('Paint upscale result application', () => {
  it('enforces the shared-editing gate before reading any result', () => {
    const { ports } = applyFixture();
    ports.blocked.mockReturnValue(true);
    applyUpscaleResult(ports);
    expect(ports.result).not.toHaveBeenCalled();
    expect(ports.confirm).not.toHaveBeenCalled();
    expect(ports.snapshot).not.toHaveBeenCalled();
  });

  it.each([null, [0, 1], [-1, 1], [1.5, 1], [NaN, 1], [Infinity, 1], [4001, 2000], [8193, 1], [1, 8193]])(
    'leaves the document untouched for missing or invalid dimensions %j',
    (size) => {
      const { ports } = applyFixture();
      ports.result.mockReturnValue(size ? resultCanvas(size[0], size[1]) : null);
      applyUpscaleResult(ports);
      expect(ports.confirm).not.toHaveBeenCalled();
      expect(ports.snapshot).not.toHaveBeenCalled();
      expect(ports.newLayer).not.toHaveBeenCalled();
      expect(ports.restore).not.toHaveBeenCalled();
      expect(ports.remember).not.toHaveBeenCalled();
      expect(ports.close).not.toHaveBeenCalled();
    },
  );

  it.each([
    [4000, 2000],
    [8192, 1],
    [1, 8192],
  ])('accepts the exact canvas limit %i × %i', (width, height) => {
    const { ports } = applyFixture();
    ports.result.mockReturnValue(resultCanvas(width, height));
    applyUpscaleResult(ports);
    expect(ports.newLayer).toHaveBeenCalledExactlyOnceWith('Upscaled image', width, height);
    expect(ports.restore).toHaveBeenCalledOnce();
  });

  it.each(['declined', 'replaced', 'cleared'] as const)(
    'does not prepare or apply a %s result during confirmation',
    (reason) => {
      const { ports } = applyFixture();
      ports.confirm.mockImplementation(() => {
        if (reason !== 'declined') ports.result.mockReturnValue(reason === 'cleared' ? null : resultCanvas());
        return reason !== 'declined';
      });
      applyUpscaleResult(ports);
      expect(ports.snapshot).not.toHaveBeenCalled();
      expect(ports.newLayer).not.toHaveBeenCalled();
      expect(ports.restore).not.toHaveBeenCalled();
      expect(ports.remember).not.toHaveBeenCalled();
      expect(ports.close).not.toHaveBeenCalled();
    },
  );

  it.each(['allocation', 'context', 'copy'] as const)('preserves the document and history on %s failure', (failure) => {
    const { ports, getContext, context } = applyFixture();
    if (failure === 'allocation')
      ports.newLayer.mockImplementation(() => {
        throw new Error('Allocation failed');
      });
    if (failure === 'context') getContext.mockReturnValue(null);
    if (failure === 'copy')
      context.drawImage.mockImplementation(() => {
        throw new Error('Copy failed');
      });
    applyUpscaleResult(ports);
    expect(ports.status).toHaveBeenCalledExactlyOnceWith(
      {
        allocation: 'Allocation failed',
        context: 'Could not create a canvas for the upscaled image.',
        copy: 'Copy failed',
      }[failure],
    );
    expect(ports.restore).not.toHaveBeenCalled();
    expect(ports.remember).not.toHaveBeenCalled();
    expect(ports.close).not.toHaveBeenCalled();
    expect(ports.say).not.toHaveBeenCalled();
  });

  it('prepares an independent raster then applies one undoable replacement before closing', () => {
    const { ports, canvas, layer, before, context, events } = applyFixture();
    applyUpscaleResult(ports);
    expect(ports.confirm).toHaveBeenCalledExactlyOnceWith(
      'Replace layers with the upscaled image? You can undo this action.',
    );
    expect(ports.newLayer).toHaveBeenCalledExactlyOnceWith('Upscaled image', canvas.width, canvas.height);
    expect(context.drawImage).toHaveBeenCalledExactlyOnceWith(canvas, 0, 0);
    expect(ports.restore).toHaveBeenCalledExactlyOnceWith({
      width: 320,
      height: 200,
      layers: [layer],
      activeId: layer.id,
      revision: expect.any(Symbol),
    });
    expect(layer.canvas).not.toBe(canvas);
    expect(ports.remember).toHaveBeenCalledExactlyOnceWith(before);
    expect(ports.remember.mock.calls[0][0]).toBe(before);
    expect(events).toEqual(['snapshot', 'allocate', 'copy', 'restore', 'remember', 'close', 'say']);
    expect(ports.say).toHaveBeenCalledExactlyOnceWith('Opened upscaled image. Save or export to keep it.');
    expect(ports.status).not.toHaveBeenCalled();
  });
});
