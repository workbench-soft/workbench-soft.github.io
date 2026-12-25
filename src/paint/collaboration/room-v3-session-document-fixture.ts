import { vi } from 'vitest';
import { openRoomV3Session } from './room-v3-session';
import { v3SessionServiceFixture } from './room-v3-session-service-fixture';
import type { DocumentV2Edit, DocumentV2EditKind } from './document-v2-editor-types';

export const added = 'b'.repeat(32);
export const merged = 'c'.repeat(32);

export async function v3DocumentSession() {
  const f = await v3SessionServiceFixture();
  const session = await openRoomV3Session(f.options);
  await session.connect();
  const layer = (id: string, value: number): NonNullable<DocumentV2Edit['add']>[number] => ({
    id,
    order: id === added ? 1024 : 2048,
    name: 'Layer ' + id[0],
    visible: true,
    locked: false,
    opacity: 1,
    blend: 'source-over',
    pixels: new Uint8ClampedArray(32).fill(value),
    object: null,
  });
  const edit = (kind: DocumentV2EditKind, value: DocumentV2Edit, target = session) =>
    target.document({ epoch: 1, revision: target.status().revision!, kind, edit: value });
  const shown = () =>
    vi
      .mocked(f.options.publish)
      .mock.calls.at(-1)![0]
      .document.layers.map(({ id, pixels, colorCorrection }) => [id[0], pixels[0], colorCorrection?.records.length]);
  return { ...f, session, layer, edit, shown };
}
