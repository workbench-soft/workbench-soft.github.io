import { describe, expect, it, vi } from 'vitest';
import { saveLayeredProject } from './engine/project-commands';

function fixture() {
  const payload = { format: 'workbench-paint', layers: [{ opacity: 0.5 }] };
  const ports = {
    busy: vi.fn(() => false),
    settleOpacity: vi.fn(),
    encode: vi.fn(() => payload),
    download: vi.fn(),
    markSaved: vi.fn(),
    say: vi.fn(),
  };
  return { payload, ports };
}

describe('Paint layered project saving', () => {
  it('settles pending opacity before encoding and marks a successful download saved', () => {
    const { payload, ports } = fixture();
    ports.settleOpacity.mockImplementationOnce(() => {
      payload.layers[0]!.opacity = 0.75;
    });
    expect(saveLayeredProject(ports)).toBe(true);
    expect(ports.download).toHaveBeenCalledWith(JSON.stringify(payload));
    expect(JSON.parse(ports.download.mock.calls[0]![0]).layers[0].opacity).toBe(0.75);
    expect(ports.markSaved).toHaveBeenCalledOnce();
    expect(ports.say).toHaveBeenCalledWith('Layered project saved.');
  });

  it('preserves unsaved state after encoding or download failure', () => {
    for (const method of ['encode', 'download'] as const) {
      const { ports } = fixture();
      ports[method].mockImplementationOnce(() => {
        throw new Error('Failed');
      });
      expect(saveLayeredProject(ports)).toBe(false);
      expect(ports.markSaved).not.toHaveBeenCalled();
      expect(ports.say).toHaveBeenCalledWith('Could not save the layered project.');
    }
  });

  it.each([{ png: 'data:,' }, { png: 'data:image/png;base64,AA==', originalRaster: { png: 'data:,' } }])(
    'keeps the artwork unsaved when a canvas encodes to an empty image',
    (layer) => {
      const { ports } = fixture();
      ports.encode.mockReturnValue({ format: 'workbench-paint', layers: [{ opacity: 1, ...layer }] });
      expect(saveLayeredProject(ports)).toBe(false);
      expect(ports.download).not.toHaveBeenCalled();
      expect(ports.markSaved).not.toHaveBeenCalled();
      expect(ports.say).toHaveBeenCalledWith('Could not save the layered project.');
    },
  );

  it('saves a layer whose name looks like an empty image', () => {
    const { ports } = fixture();
    const layer = { opacity: 1, name: '"png":"data:,"' };
    ports.encode.mockReturnValue({ format: 'workbench-paint', layers: [layer] });
    expect(saveLayeredProject(ports)).toBe(true);
  });

  it('does not serialize a document during a gesture or project load', () => {
    const { ports } = fixture();
    ports.busy.mockReturnValue(true);
    expect(saveLayeredProject(ports)).toBe(false);
    expect(ports.settleOpacity).not.toHaveBeenCalled();
    expect(ports.encode).not.toHaveBeenCalled();
    expect(ports.download).not.toHaveBeenCalled();
  });
});
