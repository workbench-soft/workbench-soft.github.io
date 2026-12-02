import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it, vi } from 'vitest';

const html = readFileSync(new URL('../../public/paint/index.html', import.meta.url), 'utf8');
const helpers = html.slice(
  html.indexOf('      function encodeRecoveryLayer('),
  html.indexOf('      async function initRecovery('),
);

function fixture(defer = false) {
  const enabled = { checked: true };
  const blob = new Blob(['pixels'], { type: 'image/png' });
  const put = vi.fn();
  const remove = vi.fn();
  const status = vi.fn();
  const error = vi.fn();
  const schedule = vi.fn(() => 1);
  let release = () => {};
  const canvas = {
    toBlob(callback: (value: Blob) => void) {
      if (defer) release = () => callback(blob);
      else callback(blob);
    },
  };
  const api = runInNewContext(
    `let revision = Symbol(), savedRevision = revision, documentGeneration = Symbol();
     let recoveryReady = true, recoverySaving = false, recoverySavedRevision = null, recoveryTimer = 0;
     let recoveryQueue = Promise.resolve(), gesture = null, loadingProject = false, opacityEdit = null;
     const recoveryId = 'this-tab', image = { width: 3, height: 2 };
     const layers = [{ id: 7, canvas, name: 'Ink', opacity: 0.5, visible: true, locked: false, blend: 'source-over' }];
     const documentState = () => ({ layers, activeId: 7, revision });
     const hasUnsavedChanges = () => revision !== savedRevision;
     const refreshRecoveryDrafts = async () => {};
     ${helpers}
     ({
       edit: () => { revision = Symbol(); scheduleRecovery(); },
       clean: () => { savedRevision = revision; scheduleRecovery(); },
       switchDocument: () => { documentGeneration = Symbol(); revision = Symbol(); savedRevision = revision; scheduleRecovery(); },
       flushRecovery,
       idle: () => recoveryQueue,
       disable: () => { enabled.checked = false; scheduleRecovery(); },
     });`,
    {
      canvas,
      enabled,
      $: () => enabled,
      setTimeout: schedule,
      clearTimeout: () => {},
      recoveryRequest: async (_mode: string, action: (store: object) => unknown) => action({ put, delete: remove }),
      recoveryStatus: status,
      recoveryError: error,
    },
  );
  return { api, put, remove, blob, status, error, schedule, release: () => release() };
}

describe('Paint local recovery', () => {
  it('keeps the first checkpoint timer during continuous edits', () => {
    const { api, schedule } = fixture();
    api.edit();
    api.edit();
    expect(schedule).toHaveBeenCalledTimes(1);
  });

  it('writes editable layers once per completed revision and clears only this tab on save', async () => {
    const { api, put, remove, blob } = fixture();
    api.edit();
    api.flushRecovery();
    await api.idle();
    expect(put).toHaveBeenCalledTimes(1);
    expect(put.mock.calls[0][0]).toMatchObject({
      id: 'this-tab',
      project: {
        format: 'workbench-paint',
        version: 1,
        width: 3,
        height: 2,
        active: 0,
        layers: [{ name: 'Ink', opacity: 0.5, png: blob }],
      },
    });
    expect(put.mock.calls[0][0].project.layers[0]).not.toHaveProperty('canvas');
    api.flushRecovery();
    await api.idle();
    expect(put).toHaveBeenCalledTimes(1);
    api.clean();
    await api.idle();
    expect(remove).toHaveBeenCalledWith('this-tab');
  });

  it('does not commit a stale encoding after replacing the document', async () => {
    const { api, put, release } = fixture(true);
    api.edit();
    api.flushRecovery();
    await Promise.resolve();
    api.switchDocument();
    release();
    await api.idle();
    expect(put).not.toHaveBeenCalled();
  });

  it('does not persist edited pixels after the user disables recovery', async () => {
    const { api, put, release } = fixture(true);
    api.edit();
    api.flushRecovery();
    await Promise.resolve();
    api.disable();
    release();
    await api.idle();
    expect(put).not.toHaveBeenCalled();
  });
});
