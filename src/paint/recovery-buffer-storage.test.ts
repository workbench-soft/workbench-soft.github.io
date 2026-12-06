import { describe, expect, it, vi } from 'vitest';
import { createRecoveryWriter, restoreRecoveryRasters } from './engine/recovery-raster-storage';

function fixture() {
  const png = new Blob(['pixels'], { type: 'image/png' });
  const colorCorrection = { version: 1, exposure: 0.5 };
  const project = {
    format: 'workbench-paint',
    version: 2,
    layers: [{ name: 'Ink', png, pixelId: 3, originalRaster: { png, pixelId: 3 }, colorCorrection }],
  };
  const record = { id: 'draft', name: 'Drawing', updated: 1, project, baseline: project, undo: [project], redo: [] };
  return { png, record };
}

describe('Paint recovery Blob compatibility', () => {
  it('preserves native Blob records on healthy storage', async () => {
    const { record } = fixture();
    const write = vi.fn(async (_record: unknown) => {});
    await createRecoveryWriter(write)(record);
    expect(write.mock.calls).toEqual([[record]]);
  });

  it('retries the exact storage failure while preserving identity and immutable PNG bytes', async () => {
    const { png, record } = fixture();
    const write = vi.fn(async (_record: unknown) => {});
    write.mockRejectedValueOnce(
      new DOMException('Error preparing Blob/File data to be stored in object store', 'UnknownError'),
    );
    const save = createRecoveryWriter(write);
    await save(record);
    const stored = write.mock.calls[1][0] as typeof record;
    expect(stored.project.layers[0].png).toBeInstanceOf(ArrayBuffer);
    expect(stored.project.layers[0].png).toBe(stored.baseline.layers[0].png);
    expect(stored.project.layers[0].png).toBe(stored.undo[0].layers[0].originalRaster.png);
    expect(record.project.layers[0].png).toBe(png);
    const operation = {};
    const current = (await restoreRecoveryRasters(stored.project, operation)) as typeof record.project;
    const baseline = (await restoreRecoveryRasters(stored.baseline, operation)) as typeof record.project;
    expect(current.layers[0].png).toBe(baseline.layers[0].png);
    expect(current.layers[0].png).toBe(current.layers[0].originalRaster.png);
    expect(await current.layers[0].png.text()).toBe('pixels');
    expect(current.layers[0].pixelId).toBe(3);
    expect(current.version).toBe(2);
    expect(current.layers[0].colorCorrection).toEqual(record.project.layers[0].colorCorrection);
    expect(baseline.layers[0].colorCorrection).toEqual(record.baseline.layers[0].colorCorrection);
    await save(record);
    expect(write).toHaveBeenCalledTimes(3);
  });

  it('does not retry quota errors and preserves old Blob values when reading', async () => {
    const { record, png } = fixture();
    const write = vi.fn(async () => {
      throw new DOMException('Storage full', 'QuotaExceededError');
    });
    await expect(createRecoveryWriter(write)(record)).rejects.toThrow('Storage full');
    expect(write).toHaveBeenCalledOnce();
    const restored = (await restoreRecoveryRasters(record.project, {})) as typeof record.project;
    expect(restored.layers[0].png).toBe(png);
  });
});
