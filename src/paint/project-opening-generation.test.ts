import { describe, expect, it } from 'vitest';
import { openLayeredProject } from './engine/project-opening';
import { projectOpeningFixture } from './project-opening-fixture';

describe('Paint project generation ownership', () => {
  it('rejects a decoded project after document replacement without prompting', async () => {
    const { ports, loaded, calls, state } = projectOpeningFixture();
    ports.load.mockImplementationOnce(async () => {
      state.generation = Symbol();
      return loaded;
    });
    expect(await openLayeredProject({ name: 'Old' }, null, ports)).toBeUndefined();
    expect(ports.confirmDiscard).not.toHaveBeenCalled();
    expect(ports.reset).not.toHaveBeenCalled();
    expect(ports.restore).not.toHaveBeenCalled();
    expect(ports.say).toHaveBeenCalledWith('Project opening cancelled because the document changed.');
    expect(calls.slice(-2)).toEqual(['loading:false', 'schedule']);
  });

  it('rejects a recovered project if the document changes during confirmation', async () => {
    const { ports, calls, state } = projectOpeningFixture();
    ports.confirmDiscard.mockImplementationOnce(async () => {
      state.generation = Symbol();
      return true;
    });
    expect(await openLayeredProject(null, 'old', ports)).toBeUndefined();
    expect(ports.reset).not.toHaveBeenCalled();
    expect(ports.setDraftId).not.toHaveBeenCalled();
    expect(ports.checkpoint).not.toHaveBeenCalled();
    expect(calls.slice(-2)).toEqual(['loading:false', 'schedule']);
  });
});
