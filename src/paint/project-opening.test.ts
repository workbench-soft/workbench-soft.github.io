import { describe, expect, it } from 'vitest';
import { openLayeredProject } from './engine/project-opening';
import { projectOpeningFixture } from './project-opening-fixture';

describe('Paint project opening', () => {
  it('commits the loaded document and original history references in order', async () => {
    const { ports, loaded, calls } = projectOpeningFixture();
    const file = { name: 'Artwork.paint.json' };
    expect(await openLayeredProject(file, null, ports)).toBe(true);
    expect(ports.load).toHaveBeenCalledWith(file, null);
    expect(ports.restore.mock.calls[0]?.[0]).toBe(loaded.current);
    expect(ports.setBaseline.mock.calls[0]?.[0]).toBe(loaded.baseline);
    expect(ports.replaceHistory.mock.calls[0]?.[0]).toBe(loaded.past);
    expect(ports.replaceHistory.mock.calls[0]?.[1]).toBe(loaded.next);
    expect(ports.setName).toHaveBeenCalledWith(file.name);
    expect(ports.setDraftId).not.toHaveBeenCalled();
    expect(ports.checkpoint).not.toHaveBeenCalled();
    expect(calls).toEqual([
      'loading:true',
      'load',
      'confirm',
      'reset',
      'restore',
      'baseline',
      'history',
      'name',
      'enableReset',
      'saved',
      'refreshHistory',
      'recent',
      'say',
      'loading:false',
      'schedule',
    ]);
  });

  it('marks a complete recovery checkpoint only after restoring its ID and history', async () => {
    const { ports, loaded, calls } = projectOpeningFixture();
    loaded.record = { name: 'Recovered work', baseline: {} };
    expect(await openLayeredProject(null, 'draft-id', ports)).toBe(true);
    expect(ports.setName).toHaveBeenCalledWith('Recovered work');
    expect(ports.setDraftId).toHaveBeenCalledWith('draft-id');
    expect(ports.checkpoint.mock.calls[0]).toEqual([loaded.current, loaded.past, loaded.next]);
    expect(ports.checkpoint.mock.calls[0]?.[0]).toBe(loaded.current);
    expect(calls.indexOf('history')).toBeLessThan(calls.indexOf('draft'));
    expect(calls.indexOf('draft')).toBeLessThan(calls.indexOf('checkpoint'));
    expect(ports.say).toHaveBeenCalledWith('Recent project opened with its edit history.');
  });

  it('continues a damaged record as a new project and leaves the record alone', async () => {
    const { ports, loaded, calls } = projectOpeningFixture();
    ports.load.mockResolvedValueOnce({ ...loaded, record: { name: 'Ink', baseline: {} }, damaged: true });
    expect(await openLayeredProject(null, 'draft-id', ports)).toBe(true);
    expect(ports.setName).toHaveBeenCalledWith('Ink (2)');
    expect(ports.setDraftId).not.toHaveBeenCalled();
    expect(ports.checkpoint).not.toHaveBeenCalled();
    expect(calls.indexOf('damaged')).toBeGreaterThan(calls.indexOf('say'));
    expect(calls.at(-1)).toBe('schedule');
  });

  it('leaves legacy drafts uncheckpointed so their new original will be persisted', async () => {
    const { ports, loaded } = projectOpeningFixture();
    loaded.record = {};
    loaded.baseline = loaded.current;
    await openLayeredProject(null, 'legacy', ports);
    expect(ports.setBaseline.mock.calls[0]?.[0]).toBe(loaded.current);
    expect(ports.setName).toHaveBeenCalledWith('Recovered artwork');
    expect(ports.checkpoint).not.toHaveBeenCalled();
    expect(ports.say).toHaveBeenCalledWith('Legacy draft opened. Its recovered state is the new original.');
  });

  it('releases the load lock and schedules recovery when discard is refused', async () => {
    const { ports, calls } = projectOpeningFixture();
    ports.confirmDiscard.mockResolvedValue(false);
    expect(await openLayeredProject({ name: 'Other' }, null, ports)).toBeUndefined();
    expect(ports.reset).not.toHaveBeenCalled();
    expect(ports.setBaseline).not.toHaveBeenCalled();
    expect(calls).toEqual(['loading:true', 'load', 'loading:false', 'schedule']);
  });
});
