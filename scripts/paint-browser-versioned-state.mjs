import assert from 'node:assert/strict';
import { waitForBrowser } from './paint-browser-wait.mjs';

export async function waitVersionedQuarantine(page, expected) {
  try {
    return await waitForBrowser(
      page,
      async ({ id, epoch, latestEpoch, pending }) => {
        const record = (await window.paintAuthorized.records()).find((record) => record.id === id);
        const status = window.paintAuthorized.status(),
          controls = window.paintAuthorized.controls();
        window.paintVersionedQuarantine = { record, status, controls };
        return (
          record?.epoch === epoch &&
          record.latestEpoch === latestEpoch &&
          record.rejected === 'commit' &&
          record.pending === pending &&
          status?.error === (latestEpoch === undefined ? 'commit' : 'conflict') &&
          status.localReady &&
          status.pendingOperations === pending &&
          !status.durable &&
          controls?.mode === 'shared' &&
          !controls.busy &&
          controls.role === 'viewer' &&
          !controls.canReconnect &&
          !controls.canCheckpoint &&
          !controls.canReplaceGeneration &&
          document.querySelector('#undo').disabled &&
          document.querySelector('#layerAdd').disabled
        );
      },
      expected,
      { label: 'Persisted export-only quarantine' },
    );
  } catch (error) {
    const last = await page.evaluate(() => window.paintVersionedQuarantine);
    throw new Error(`Quarantine did not complete: expected ${JSON.stringify(expected)}; last ${JSON.stringify(last)}`, {
      cause: error,
    });
  }
}

export async function waitVersionedEpoch(page, epoch, revision = 0) {
  try {
    const current = await waitForBrowser(
      page,
      async ({ epoch, revision }) => {
        const status = window.paintAuthorized.status(),
          controls = window.paintAuthorized.controls();
        if (
          controls?.mode !== 'shared' ||
          controls.epoch !== epoch ||
          controls.busy ||
          status?.connection !== 'connected' ||
          !status.providerSynced ||
          !status.localReady ||
          !status.durable ||
          status.pendingOperations !== 0
        )
          return false;
        window.paintVersionedEpoch = { status, controls, records: await window.paintAuthorized.records() };
        const document = await window.paintAuthorized.document('confirmed');
        window.paintVersionedEpoch.document = {
          recordId: document.recordId,
          epoch: document.epoch,
          revision: document.revision,
        };
        return document.epoch === epoch && document.revision >= revision ? document : false;
      },
      { epoch, revision },
      { label: `Confirmed epoch ${epoch}, revision >= ${revision}` },
    );
    assert.equal(current.epoch, epoch);
    return current;
  } catch (error) {
    const last = await page.evaluate(() => window.paintVersionedEpoch);
    throw new Error(`Confirmed epoch ${epoch}, revision >= ${revision} did not become ready: ${JSON.stringify(last)}`, {
      cause: error,
    });
  }
}
