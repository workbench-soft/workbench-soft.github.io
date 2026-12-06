import { SharedRoomFailure } from './room-api';
import { RoomGenerationChanged } from './room-load-identity';
import { listRoomGenerations } from './room-generations';
import { recoverServerGeneration } from './room-load-generation';
import { roomGenerationBasis } from './room-generation-basis';
import { roomGenerationSource } from './room-generation-source';
import { applyRoomGeneration } from './room-generation-apply';
import { roomEngine } from './room-engine';
import type { RoomGenerationActionOptions } from './room-generation-action-types';
import type { ActiveRoom } from './room-active';

export function createRoomGenerationControls(options: RoomGenerationActionOptions) {
  const { api, storage } = options;
  const current = () => {
    options.assertLive();
    const active = options.active();
    if (!active?.session || active.record.documentVersion !== 2) throw new SharedRoomFailure('access');
    active.session.role();
    return active;
  };
  async function read<T>(active: ActiveRoom, action: () => Promise<T>) {
    try {
      return await action();
    } catch (error) {
      if (error instanceof RoomGenerationChanged && options.active() === active && !options.signal.aborted)
        await active.session?.generationChanged(error.latestEpoch);
      throw error;
    }
  }
  const retained = (active: ActiveRoom, epoch: number) =>
    read(active, () =>
      recoverServerGeneration({
        api,
        storage,
        record: active.record,
        epoch,
        onRecord: (record) => options.claim(record.id),
      }),
    );
  return {
    generations: () => {
      const active = current();
      return read(active, () => listRoomGenerations({ api, record: active.record }));
    },
    async checkpoint() {
      const basis = roomGenerationBasis(options.target, current());
      if (basis.record.member?.role !== 'owner') throw new SharedRoomFailure('access');
      await applyRoomGeneration(options, basis, () => basis.source.captureCurrent!(), 'checkpoint');
    },
    async restoreGeneration(epoch: number) {
      const basis = roomGenerationBasis(options.target, current());
      await applyRoomGeneration(
        options,
        basis,
        async () => {
          const prepared = await retained(basis.active, epoch);
          try {
            return await roomGenerationSource(prepared, options.signal);
          } finally {
            prepared.dispose();
          }
        },
        'restore',
      );
    },
    async recoverGeneration(epoch: number) {
      const active = current();
      const prepared = await retained(active, epoch);
      let release = () => {};
      try {
        const { source } = await roomEngine(options.target, options.signal);
        if (!source.hold) throw new SharedRoomFailure('operation');
        release = source.hold(true);
        await options.detach(active);
        release();
        release = () => {};
        await options.attach(prepared);
      } catch (error) {
        prepared.dispose();
        throw error;
      } finally {
        release();
      }
    },
    async retireGeneration(epoch: number) {
      const active = current();
      if (active.session!.role() !== 'owner') throw new SharedRoomFailure('access');
      const versions = await read(active, () => listRoomGenerations({ api, record: active.record }));
      if (!versions.retained.some((item) => item.epoch === epoch)) throw new SharedRoomFailure('operation');
      options.assertLive();
      await api.room(active.record, '/generations/' + epoch, 'DELETE', { expectedRevision: versions.revision });
    },
  };
}
