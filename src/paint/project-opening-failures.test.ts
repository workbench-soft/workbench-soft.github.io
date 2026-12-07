import { describe, expect, it } from 'vitest';
import { openLayeredProject } from './engine/project-opening';
import { projectOpeningFixture } from './project-opening-fixture';

describe('Paint project load isolation', () => {
  it('holds the load lock through asynchronous decoding and refuses another open', async () => {
    const { ports, loaded, calls } = projectOpeningFixture();
    let resolve!: (value: typeof loaded) => void;
    ports.load.mockImplementationOnce(
      () =>
        new Promise((done) => {
          resolve = done;
        }),
    );
    const first = openLayeredProject({ name: 'First' }, null, ports);
    expect(ports.busy()).toBe(true);
    expect(await openLayeredProject({ name: 'Second' }, null, ports)).toBeUndefined();
    expect(ports.load).toHaveBeenCalledOnce();
    expect(ports.reset).not.toHaveBeenCalled();
    resolve(loaded);
    await first;
    expect(ports.busy()).toBe(false);
    expect(calls.slice(-2)).toEqual(['loading:false', 'schedule']);
  });

  it('does not touch state or schedule work when already busy', async () => {
    const { ports, calls } = projectOpeningFixture();
    ports.busy.mockReturnValue(true);
    await openLayeredProject(null, 'draft', ports);
    expect(calls).toEqual([]);
  });

  it('keeps the document intact after decode failure and always releases the lock', async () => {
    const { ports, calls } = projectOpeningFixture();
    ports.load.mockRejectedValueOnce(new Error('Invalid project'));
    await openLayeredProject({ name: 'Broken' }, null, ports);
    expect(ports.confirmDiscard).not.toHaveBeenCalled();
    expect(ports.reset).not.toHaveBeenCalled();
    expect(ports.say).toHaveBeenCalledWith('Invalid project');
    expect(calls.slice(-2)).toEqual(['loading:false', 'schedule']);
  });

  it('keeps the lock during discard protection and recent refresh', async () => {
    const { ports } = projectOpeningFixture();
    ports.confirmDiscard.mockImplementationOnce(async () => {
      expect(ports.busy()).toBe(true);
      return true;
    });
    ports.refreshRecent.mockImplementationOnce(async () => {
      expect(ports.busy()).toBe(true);
    });
    await openLayeredProject({ name: 'Other' }, null, ports);
    expect(ports.busy()).toBe(false);
  });

  it('propagates draft errors to an open Recent panel and releases the lock', async () => {
    const { ports, calls } = projectOpeningFixture();
    const error = new Error('Storage unavailable');
    ports.load.mockRejectedValueOnce(error);
    ports.recentOpen.mockReturnValue(true);
    await expect(openLayeredProject(null, 'draft', ports)).rejects.toBe(error);
    expect(ports.say).toHaveBeenCalledWith(error.message);
    expect(calls.slice(-2)).toEqual(['loading:false', 'schedule']);
  });

  it('acknowledges an adopted file even if refreshing Recent fails', async () => {
    const { ports, loaded, calls } = projectOpeningFixture();
    ports.refreshRecent.mockRejectedValueOnce(new Error('Refresh failed'));
    expect(await openLayeredProject({ name: 'Other' }, null, ports)).toBe(true);
    expect(ports.restore.mock.calls[0]?.[0]).toBe(loaded.current);
    expect(ports.say).toHaveBeenCalledWith('Layered project opened.');
    expect(ports.status).toHaveBeenCalledWith('Project opened, but Recent could not refresh. Open Recent to retry.');
    expect(calls.slice(-2)).toEqual(['loading:false', 'schedule']);
  });

  it('acknowledges an adopted draft from the open Recent panel despite list failure', async () => {
    const { ports, loaded, calls } = projectOpeningFixture();
    loaded.record = { name: 'Recovered', baseline: {} };
    ports.recentOpen.mockReturnValue(true);
    ports.refreshRecent.mockRejectedValueOnce(new Error('Refresh failed'));
    expect(await openLayeredProject(null, 'draft', ports)).toBe(true);
    expect(ports.setDraftId).toHaveBeenCalledWith('draft');
    expect(ports.checkpoint).toHaveBeenCalledWith(loaded.current, loaded.past, loaded.next);
    expect(ports.say).toHaveBeenCalledWith('Recent project opened with its edit history.');
    expect(ports.status).toHaveBeenLastCalledWith(
      'Project opened, but Recent could not refresh. Open Recent to retry.',
    );
    expect(calls.slice(-2)).toEqual(['loading:false', 'schedule']);
  });
});
