import { describe, expect, it } from 'vitest';
import { generateInpaintRegion } from './engine/inpaint-generation';
import { fixture } from './inpaint-generation-fixture';
import { fixture as workflow, options } from './inpaint-workflow-fixture';
import { runInpaint } from './engine/inpaint-workflow';

describe('Paint deferred Inpaint modules', () => {
  it('does not load private seam code or upload a local repair', async () => {
    const f = fixture();
    expect(await generateInpaintRegion(f.region, { ...f.options, gemini: false }, f.ports)).toBe(f.crop.canvas);
    expect(f.ports.local).toHaveBeenCalledOnce();
    expect(f.ports.loadSeam).not.toHaveBeenCalled();
    expect(f.ports.fetch).not.toHaveBeenCalled();
  });

  it('does not upload after cancellation during the seam module load', async () => {
    const f = fixture();
    const controller = new AbortController();
    const load = f.ports.loadSeam.getMockImplementation()!;
    f.ports.loadSeam.mockImplementationOnce(async () => {
      controller.abort();
      return load();
    });
    expect(await generateInpaintRegion(f.region, { ...f.options, signal: controller.signal }, f.ports)).toBeNull();
    expect(f.ports.fetch).not.toHaveBeenCalled();
    expect(f.ports.matchSeam).not.toHaveBeenCalled();
  });

  it('reports a failed generation module load and leaves artwork unchanged', async () => {
    const f = workflow();
    f.ports.generate.mockRejectedValueOnce(Error('Failed to load repair module'));
    await runInpaint(options, f.ports);
    expect(f.ports.request.error).toHaveBeenCalledWith('Failed to load repair module');
    expect(f.ports.request.current()).toBeNull();
    expect(f.ports.request.busy).toHaveBeenLastCalledWith(false);
    expect(f.ports.commit).not.toHaveBeenCalled();
  });

  it('discards a module failure from a cancelled request', async () => {
    const f = workflow();
    f.ports.generate.mockImplementationOnce(async () => {
      f.ports.request.current()?.abort();
      throw Error('Cancelled module load');
    });
    await runInpaint(options, f.ports);
    expect(f.ports.request.error).not.toHaveBeenCalled();
    expect(f.ports.commit).not.toHaveBeenCalled();
    expect(f.ports.request.current()).toBeNull();
  });
});
