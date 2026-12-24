import { describe, expect, it, vi } from 'vitest';
import { saveLayeredProject } from './engine/project-commands';

function fixture() {
  const payload = { format: 'workbench-paint', layers: [{ opacity: 0.5 }] };
  const ports = {
    busy: vi.fn(() => false),
    settleOpacity: vi.fn(),
    capture: vi.fn(() => payload),
    encode: vi.fn(async (state: typeof payload): Promise<unknown> => state),
    download: vi.fn(),
    markSaved: vi.fn(),
    say: vi.fn(),
  };
  return { payload, ports };
}

describe('Paint layered project saving', () => {
  it('settles pending opacity before encoding and marks a successful download saved', async () => {
    const { payload, ports } = fixture();
    ports.settleOpacity.mockImplementationOnce(() => {
      payload.layers[0]!.opacity = 0.75;
    });
    expect(await saveLayeredProject(ports)).toBe(true);
    expect(ports.download).toHaveBeenCalledWith(JSON.stringify(payload));
    expect(JSON.parse(ports.download.mock.calls[0]![0]).layers[0].opacity).toBe(0.75);
    expect(ports.markSaved).toHaveBeenCalledExactlyOnceWith(payload);
    expect(ports.say).toHaveBeenCalledWith('Layered project saved.');
  });

  it('preserves unsaved state after encoding or download failure', async () => {
    for (const method of ['encode', 'download'] as const) {
      const { ports } = fixture();
      ports[method].mockImplementationOnce(() => {
        throw new Error('Failed');
      });
      expect(await saveLayeredProject(ports)).toBe(false);
      expect(ports.markSaved).not.toHaveBeenCalled();
      expect(ports.say).toHaveBeenCalledWith('Could not save the layered project.');
    }
  });

  it.each([{ png: 'data:,' }, { png: 'data:image/png;base64,AA==', originalRaster: { png: 'data:,' } }])(
    'keeps the artwork unsaved when a canvas encodes to an empty image',
    async (layer) => {
      const { ports } = fixture();
      ports.encode.mockResolvedValue({ format: 'workbench-paint', layers: [{ opacity: 1, ...layer }] });
      expect(await saveLayeredProject(ports)).toBe(false);
      expect(ports.download).not.toHaveBeenCalled();
      expect(ports.markSaved).not.toHaveBeenCalled();
      expect(ports.say).toHaveBeenCalledWith('Could not save the layered project.');
    },
  );

  it('saves a layer whose name looks like an empty image', async () => {
    const { ports } = fixture();
    const layer = { opacity: 1, name: '"png":"data:,"' };
    ports.encode.mockResolvedValue({ format: 'workbench-paint', layers: [layer] });
    expect(await saveLayeredProject(ports)).toBe(true);
  });

  it('shows progress and marks only the captured state saved when an edit lands during encoding', async () => {
    const { payload, ports } = fixture();
    const pending = Promise.withResolvers<unknown>();
    ports.encode.mockReturnValueOnce(pending.promise);
    const saving = saveLayeredProject(ports);
    expect(ports.say.mock.calls).toEqual([['Saving project…']]);
    ports.capture.mockReturnValue({ ...payload, layers: [] });
    pending.resolve(payload);
    expect(await saving).toBe(true);
    expect(ports.capture).toHaveBeenCalledOnce();
    expect(ports.markSaved).toHaveBeenCalledExactlyOnceWith(payload);
  });

  it('does not serialize a document during a gesture or project load', async () => {
    const { ports } = fixture();
    ports.busy.mockReturnValue(true);
    expect(await saveLayeredProject(ports)).toBe(false);
    expect(ports.settleOpacity).not.toHaveBeenCalled();
    expect(ports.encode).not.toHaveBeenCalled();
    expect(ports.download).not.toHaveBeenCalled();
  });
});
