import { SharedRoomFailure } from './room-api';
import { captureRoomGeneration, type RoomGenerationDraft } from './room-project-generation';
import { persistRoomGeneration } from './room-generation-persist';
import { submitRoomGeneration } from './room-generation-submit';
import { recoverUnsavedRoomGeneration } from './room-generation-recover';
import { createRoomAssetWriter } from './room-assets-writer';
import type { RoomGenerationBasis } from './room-generation-basis';
import type { RoomGenerationActionOptions } from './room-generation-action-types';
import type { ShareSource } from './share-source-types';
import type { PreparedRoom } from './room-project-types';

export async function applyRoomGeneration(
  options: RoomGenerationActionOptions,
  basis: RoomGenerationBasis,
  read: () => ShareSource | Promise<ShareSource>,
  reason: RoomGenerationDraft['reason'],
) {
  options.assertLive();
  if (options.active() !== basis.active) throw new SharedRoomFailure('changed');
  let release = basis.source.hold!(reason === 'resize');
  const unhold = () => {
    const stop = release;
    release = () => {};
    stop();
  };
  const writer = createRoomAssetWriter(
    { api: options.api, storage: options.storage, record: basis.record },
    basis.previous,
  );
  let draft: RoomGenerationDraft | undefined,
    detached = false,
    prepared: PreparedRoom | undefined;
  try {
    const source = await read();
    draft = await captureRoomGeneration({
      source,
      previous: basis.previous,
      record: basis.record,
      reason,
      stageAsset: (input) => writer.stage(input, options.signal),
    });
    const attached = options.active() === basis.active;
    detached = true;
    if (attached) await options.detach(basis.active);
    else await basis.active.dispose();
    const record = await persistRoomGeneration({ storage: options.storage, record: basis.record, draft });
    options.assertLive();
    // Leaving during asset preparation preserves the completed candidate, but never submits it.
    if (!attached) throw new SharedRoomFailure('operation');
    prepared = await submitRoomGeneration({ api: options.api, storage: options.storage, record });
    unhold();
    await options.attach(prepared);
    prepared = undefined;
  } catch (error) {
    prepared?.dispose();
    if (
      detached &&
      draft &&
      !options.signal.aborted &&
      error instanceof SharedRoomFailure &&
      error.code === 'storage'
    ) {
      try {
        const recovered = await recoverUnsavedRoomGeneration({ storage: options.storage, record: basis.record, draft });
        unhold();
        await options.attach(recovered);
      } catch {
        /* The suspended local artwork is restored even if the cache cannot be read. */
      }
    }
    throw error;
  } finally {
    writer.dispose();
    unhold();
  }
}
