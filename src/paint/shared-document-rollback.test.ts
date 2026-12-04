import { describe, expect, it, vi } from 'vitest';
import { sharedCanvas } from './shared-canvas-fixture';
import { documentEditFixture as fixture } from './shared-document-edits-fixture';

describe('shared document rollback and failed staging', () => {
  it('restores the captured base after a synchronous capture failure even when cancellation throws', () => {
    const f = fixture(),
      before = f.state();
    f.edits.begin('result');
    f.replace({ ...before, width: 3 });
    f.commands.cancel.mockImplementationOnce(() => {
      throw new Error('cancel failed');
    });
    expect(f.edits.finish({ ...before })).toBe(true);
    expect(f.state()).toBe(before);
    expect(f.edits.pending).toBe(false);
    expect(f.commands.commit).not.toHaveBeenCalled();
    expect(f.changed).toHaveBeenCalledOnce();
    expect(f.failed.mock.calls[0]![0]).toBeInstanceOf(AggregateError);
  });
  it('retains the completed optimistic canvas for export if asynchronous staging fails', async () => {
    const f = fixture(),
      before = f.state();
    f.edits.begin('result');
    const completed = { ...before, layers: [{ ...before.layers[0]!, canvas: sharedCanvas().canvas }] };
    f.replace(completed);
    f.commands.commit.mockRejectedValueOnce(new Error('storage unavailable'));
    f.edits.finish(before);
    await vi.waitFor(() => expect(f.edits.pending).toBe(false));
    expect(f.state()).toBe(completed);
    expect(f.restore).not.toHaveBeenCalled();
    expect(f.failed).toHaveBeenCalledOnce();
    expect(f.changed).toHaveBeenCalledOnce();
  });
  it('lets queued canonical projection win after a synchronous rollback releases its ticket', () => {
    const f = fixture(),
      before = f.state();
    const remote = { ...before, layers: [{ ...before.layers[0]!, name: 'Peer update' }] };
    f.edits.begin('result');
    f.replace({ ...before, width: 3 });
    // The real controller flushes a queued peer snapshot when cancel releases the draft.
    f.commands.cancel.mockImplementation(() => {
      f.replace(remote);
    });
    f.edits.finish(before);
    expect(f.state()).toBe(remote);
    expect(f.edits.pending).toBe(false);
    expect(f.commands.commit).not.toHaveBeenCalled();
  });
});
