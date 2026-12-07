import { Y, b64, cloneDoc, randomUUID, successful, inviteMember } from './helpers.mjs';
import { document, layer, roots, patch, envelope } from './v2-document.mjs';
import { upload } from './v2-helpers.mjs';
import { initializeV3, edit, entry, root, send, stack, state } from './v3-fixture.mjs';

export async function checkpointFixture(service) {
  const f = await initializeV3(service);
  const owner = f.data.member.id;
  const editor = await inviteMember(service, f, 'editor');
  const viewer = await inviteMember(service, f, 'viewer');
  const key = 'layer:' + f.layerId;
  const coverage = Uint8Array.of(0, 0, 0, 32, 0, 0, 0, 128, 0, 0, 0, 255, 0, 0, 0, 0);
  const mask = await upload(service, f, coverage, 2, 2);
  const adjustment = entry(editor.member.id, stack(1, mask));
  const composition = entry(owner, stack(-0.5));
  await successful(await send(service, f, edit(await state(service, f), key, adjustment), editor.token));
  await successful(await send(service, f, edit(await state(service, f), 'composition', composition)));
  const basis = await state(service, f);
  const painted = cloneDoc(basis);
  try {
    const { operation, update } = patch(painted, f.layerId, owner);
    await successful(
      await send(service, f, envelope(painted, update, { id: operation.id, expectedRevision: basis.revision })),
    );
  } finally {
    painted.destroy();
  }
  const current = await state(service, f);
  const pixels = new Uint8Array(8 * 8 * 4);
  pixels.set([255, 0, 0, 255]);
  const asset = await upload(service, f, pixels, 8, 8);
  const candidate = document(2, 8, 8, [layer(f.layerId, owner, asset)]);
  candidate.getMap(root).set('schema', 1);
  candidate.getMap(root).set(key, adjustment);
  candidate.getMap(root).set('composition', composition);
  function request(doc = candidate, extra = {}) {
    return {
      v: 1,
      id: randomUUID(),
      expectedEpoch: 1,
      expectedRevision: current.revision,
      reason: 'checkpoint',
      update: b64(Y.encodeStateAsUpdate(doc)),
      ...extra,
    };
  }
  const submit = (json, token = f.ownerToken) =>
    service.request(f.path + '/generations', { method: 'POST', token, json });
  return { f, editor, viewer, owner, key, adjustment, composition, mask, asset, current, candidate, request, submit };
}

export function alteredCandidate(fixture, mutate) {
  const doc = new Y.Doc();
  try {
    Y.applyUpdate(doc, Y.encodeStateAsUpdate(fixture.candidate));
    mutate(doc, doc.getMap(root), doc.getMap(roots.layers).get(fixture.f.layerId));
    return fixture.request(doc);
  } finally {
    doc.destroy();
  }
}
