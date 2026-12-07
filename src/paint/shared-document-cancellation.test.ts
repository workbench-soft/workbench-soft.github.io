import { describe, expect, it, vi } from 'vitest';
import { documentEditFixture as fixture } from './shared-document-edits-fixture';

describe('Paint owned shared edit cancellation', () => {
  it('releases the captured ticket once without canceling a replacement', () => {
    const f = fixture();
    expect(f.edits.begin('result')).toBe(true);
    const release = f.edits.captureCancellation();
    release();
    expect(f.edits.pending).toBe(false);
    expect(f.commands.cancel).toHaveBeenCalledOnce();
    expect(f.edits.begin('result')).toBe(true);
    release();
    expect(f.edits.pending).toBe(true);
    expect(f.commands.cancel).toHaveBeenCalledOnce();
    f.edits.captureCancellation()();
    expect(f.edits.pending).toBe(false);
    expect(f.commands.cancel).toHaveBeenCalledTimes(2);
  });

  it('does not release a newer ticket when an unrelated path canceled the old one', () => {
    const f = fixture();
    f.edits.begin('result');
    const release = f.edits.captureCancellation();
    f.edits.cancel();
    f.edits.begin('add');
    release();
    expect(f.edits.pending).toBe(true);
    expect(f.commands.cancel).toHaveBeenCalledOnce();
  });

  it('does not capture a future ticket or cancel a committing result', async () => {
    const f = fixture();
    const localRelease = f.edits.captureCancellation();
    f.edits.begin('result');
    localRelease();
    expect(f.edits.pending).toBe(true);
    expect(f.commands.cancel).not.toHaveBeenCalled();
    const release = f.edits.captureCancellation();
    f.edits.finish(f.state(), { results: [] });
    release();
    expect(f.commands.cancel).not.toHaveBeenCalled();
    expect(f.commands.commit).toHaveBeenCalledOnce();
    await vi.waitFor(() => expect(f.edits.pending).toBe(false));
  });
});
