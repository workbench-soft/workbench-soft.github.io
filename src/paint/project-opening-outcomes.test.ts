import { describe, expect, it } from 'vitest';
import { openLayeredProject } from './engine/project-opening';
import { projectOpeningFixture } from './project-opening-fixture';

describe('Paint project opening outcomes', () => {
  it('keeps an adopted recent project successful when its list refresh fails', async () => {
    const { ports, loaded } = projectOpeningFixture();
    loaded.record = { name: 'Recovered', baseline: {} };
    ports.recentOpen.mockReturnValue(true);
    ports.refreshRecent.mockRejectedValueOnce(Error('Storage list unavailable'));
    expect(await openLayeredProject(null, 'draft-id', ports)).toBe(true);
    expect(ports.restore).toHaveBeenCalledWith(loaded.current);
    expect(ports.checkpoint).toHaveBeenCalledWith(loaded.current, loaded.past, loaded.next);
    expect(ports.say).toHaveBeenCalledWith(
      'Recent project opened with its edit history. Could not refresh recent projects. Open Recent to retry.',
    );
    expect(ports.setLoading).toHaveBeenLastCalledWith(false);
    expect(ports.scheduleRecovery).toHaveBeenCalledOnce();
  });

  it('rejects a document generation change while decoding before prompting or adopting', async () => {
    const { ports } = projectOpeningFixture();
    ports.generation.mockReturnValueOnce('old').mockReturnValue('new');
    await openLayeredProject({ name: 'Other' }, null, ports);
    expect(ports.confirmDiscard).not.toHaveBeenCalled();
    expect(ports.reset).not.toHaveBeenCalled();
    expect(ports.scheduleRecovery).toHaveBeenCalledOnce();
  });

  it('rechecks the generation after awaiting discard confirmation', async () => {
    const { ports } = projectOpeningFixture();
    ports.generation.mockReturnValueOnce('old').mockReturnValueOnce('old').mockReturnValue('new');
    await openLayeredProject({ name: 'Other' }, null, ports);
    expect(ports.confirmDiscard).toHaveBeenCalledOnce();
    expect(ports.reset).not.toHaveBeenCalled();
    expect(ports.setLoading).toHaveBeenLastCalledWith(false);
  });

  it('does not replace an active shared document that attached during loading', async () => {
    const { ports } = projectOpeningFixture();
    ports.canReplace.mockReturnValueOnce(true).mockReturnValue(false);
    await openLayeredProject({ name: 'Other' }, null, ports);
    expect(ports.reset).not.toHaveBeenCalled();
    expect(ports.say).toHaveBeenCalledWith('Project opening cancelled. The active document changed.');
  });

  it('ignores an empty source and concurrent requests without taking another load lock', async () => {
    const { ports } = projectOpeningFixture();
    await openLayeredProject(null, null, ports);
    ports.busy.mockReturnValue(true);
    await openLayeredProject({ name: 'Other' }, null, ports);
    expect(ports.load).not.toHaveBeenCalled();
    expect(ports.setLoading).not.toHaveBeenCalled();
  });
});
