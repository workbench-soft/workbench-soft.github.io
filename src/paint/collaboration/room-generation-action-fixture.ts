import { vi } from 'vitest';
import { roomGenerationFixture } from './room-generation-service-fixture';
import { readDocumentV2 } from './document-v2-read';
import type { RoomGenerationActionOptions } from './room-generation-action-types';
import type { RoomGenerationBasis } from './room-generation-basis';
import type { ActiveRoom } from './room-active';
import type { PreparedRoom } from './room-project-types';

export async function roomGenerationActionFixture() {
  const f = await roomGenerationFixture();
  const previous = readDocumentV2(f.prepared.doc);
  const source = {
    ...f.source,
    layers: f.source.layers.map((layer, index) => ({
      ...layer,
      id: previous.layers[index].id,
      order: previous.layers[index].order,
    })),
  };
  const events: string[] = [];
  let held = false;
  const release = vi.fn(() => {
    held = false;
    events.push('release');
  });
  const port = {
    captureCurrent: vi.fn(() => source),
    hold: vi.fn((_recovery?: boolean) => {
      held = true;
      events.push('hold');
      return release;
    }),
    preview: vi.fn(),
    capture: vi.fn(),
  };
  const active = {
    prepared: f.prepared,
    record: f.record,
    dispose: vi.fn(async () => {
      events.push('drain');
    }),
  } as unknown as ActiveRoom;
  let current: ActiveRoom | null = active;
  const attached: PreparedRoom[] = [];
  const options: RoomGenerationActionOptions = {
    target: new EventTarget() as Document,
    api: f.api,
    storage: f.storage,
    signal: new AbortController().signal,
    active: () => current,
    claim: vi.fn(async () => {}),
    assertLive: () => {},
    detach: vi.fn(async (old) => {
      current = null;
      await old.dispose();
    }),
    attach: vi.fn(async (prepared) => {
      expectUnheld();
      events.push('attach');
      attached.push(prepared);
    }),
  };
  function expectUnheld() {
    if (held) throw new Error('Attachment attempted while engine was held.');
  }
  const basis: RoomGenerationBasis = {
    active,
    record: structuredClone(f.record),
    source: port,
    checkpoint: { epoch: 1, revision: 1 },
    previous,
  };
  return {
    ...f,
    source,
    basis,
    options,
    events,
    attached,
    release,
    leave: () => {
      current = null;
    },
    close: () => {
      for (const prepared of attached) prepared.dispose();
      f.prepared.dispose();
      f.doc.destroy();
    },
  };
}
