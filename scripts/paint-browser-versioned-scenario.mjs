import assert from 'node:assert/strict';
import { shareRoom, joinRoom, roomInvite } from './paint-browser-authenticated-ui.mjs';
import { prepareVersionedProject } from './paint-browser-versioned-project.mjs';
import { sameSource, snapshot, source } from './paint-browser-versioned-utils.mjs';
import { verifyVersionedLayers, verifyVersionedObjects } from './paint-browser-versioned-tools.mjs';
import { verifyVersionedSelection } from './paint-browser-versioned-selection.mjs';
import { verifyVersionedMaskedResult } from './paint-browser-versioned-results.mjs';
import { verifyVersionedGenerations } from './paint-browser-versioned-generations.mjs';
import { verifyVersionedStaleResult } from './paint-browser-versioned-recovery.mjs';

export async function runVersionedScenario(harness, setPhase) {
  const { client, content, serviceOrigin, errors } = harness;
  const owner = await client();
  setPhase('local styled text and retained import');
  await prepareVersionedProject(owner);
  setPhase('share versioned project');
  await shareRoom(owner, { expectedLayers: 3 });
  assert.equal((await snapshot(owner)).documentVersion, 2);
  const invitation = await roomInvite(owner, 'editor'),
    editor = await client();
  setPhase('join with immutable originals');
  await joinRoom(editor, invitation, 'Second editor');
  await sameSource(owner, editor);
  setPhase('layer lifecycle, properties and ordering');
  await verifyVersionedLayers(owner, editor);
  setPhase('editable text, rasterization and retained-source transform');
  await verifyVersionedObjects(owner, editor);
  setPhase('selection copy, Smart move and clone');
  await verifyVersionedSelection(owner, editor);
  setPhase('cropped masked result with deterministic worker');
  await verifyVersionedMaskedResult(owner, editor);
  assert.equal((await source(owner)).layers.length, 4);
  console.log('Versioned Paint: layer, object, selection and masked-result integration passed');
  setPhase('checkpoint, stale offline generation, fresh reload and dimension replacement');
  await verifyVersionedGenerations({ owner, editor, content, serviceOrigin });
  console.log(
    'Versioned Paint: checkpoints, old-epoch quarantine, explicit reopen and resized generation reload passed',
  );
  setPhase('stale immutable-result rejection and export-only recovery');
  await verifyVersionedStaleResult({ owner, editor, content, serviceOrigin });
  assert.deepEqual(errors, [], 'Versioned collaboration has no uncaught browser errors');
  console.log(
    'Versioned Paint: actual UI/service metadata, layer lifecycle, local history, immutable masked results, generations and rejected-result recovery passed (AI workers are deterministic integration fixtures)',
  );
}
