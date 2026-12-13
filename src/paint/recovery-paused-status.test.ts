import { describe, expect, it } from 'vitest';
import { openLayeredProject } from './engine/project-opening';
import { projectOpeningFixture } from './project-opening-fixture';

describe('Restored checkpoint status', () => {
  it('requests preference-aware feedback only after restoring a durable checkpoint', async () => {
    const { ports, loaded } = projectOpeningFixture();
    loaded.record = { name: 'Artwork', baseline: {} };
    expect(await openLayeredProject(null, 'draft', ports)).toBe(true);
    expect(ports.checkpoint).toHaveBeenCalledOnce();
    expect(ports.status).toHaveBeenCalledExactlyOnceWith(
      'Saved locally: Artwork. Original and undo/redo retained.',
      true,
    );
  });

  it('adopts a recovered project without claiming durability after its connection is lost', async () => {
    const { ports, loaded } = projectOpeningFixture();
    loaded.record = { name: 'Artwork', baseline: {} };
    ports.checkpoint.mockReturnValueOnce(false);
    expect(await openLayeredProject(null, 'draft', ports)).toBe(true);
    expect(ports.restore).toHaveBeenCalledWith(loaded.current);
    expect(ports.setBaseline).toHaveBeenCalledWith(loaded.baseline);
    expect(ports.replaceHistory).toHaveBeenCalledWith(loaded.past, loaded.next);
    expect(ports.setDraftId).toHaveBeenCalledWith('draft');
    expect(ports.status).not.toHaveBeenCalled();
    expect(ports.say).toHaveBeenCalledWith('Recent project opened with its edit history.');
    expect(ports.scheduleRecovery).toHaveBeenCalledOnce();
  });

  it('keeps actual refresh errors visible independently of autosave preference', async () => {
    const { ports, loaded } = projectOpeningFixture();
    loaded.record = { name: 'Artwork', baseline: {} };
    ports.refreshRecent.mockRejectedValueOnce(new Error('Refresh unavailable'));
    expect(await openLayeredProject(null, 'draft', ports)).toBe(true);
    expect(ports.status).toHaveBeenNthCalledWith(1, 'Saved locally: Artwork. Original and undo/redo retained.', true);
    expect(ports.status).toHaveBeenLastCalledWith(
      'Project opened, but Recent could not refresh. Open Recent to retry.',
    );
    expect(ports.checkpoint).toHaveBeenCalledOnce();
  });
});
