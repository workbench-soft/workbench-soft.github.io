import type { Blueprint } from '../src/shared/machine.ts';
import { isRoomBlueprint } from '../src/shared/machine-room-record.ts';
import { decodeModeState } from '../src/shared/machine-mode-state.ts';
import { MODE_KEY, type ModeState } from '../src/shared/machine-mode-types.ts';
import type { RoomStorage } from './machine-room-storage.ts';
import type { EditReceipt } from './machine-edit-receipts.ts';
import { validWorldReceipts } from './machine-mode-world-receipts.ts';

export type ModeWorld = { design: Blueprint; rev: number; commands?: string[]; receipts?: EditReceipt[] };
export type ModeRuntime = { state: ModeState; worlds: Map<string, ModeWorld> };

const WORLD_PREFIX = 'kinetic-mode-world-v1:';
export const worldKey = (participantId: string) => WORLD_PREFIX + participantId;
const runtimes = new WeakMap<object, ModeRuntime>();
const loading = new WeakMap<object, Promise<ModeRuntime>>();

const isWorld = (value: unknown): value is ModeWorld =>
  !!value &&
  typeof value === 'object' &&
  isRoomBlueprint((value as ModeWorld).design) &&
  Number.isSafeInteger((value as ModeWorld).rev) &&
  (value as ModeWorld).rev >= 0 &&
  validWorldReceipts((value as ModeWorld).commands, (value as ModeWorld).receipts, (value as ModeWorld).rev);

/** The runtime when this session already loaded it. */
export const loadedRuntime = (owner: object) => runtimes.get(owner);

// One runtime per room session. Mode state and competitor worlds reload from
// storage after hibernation or a restart (PRG-S09).
export function modeRuntime(owner: object, storage: RoomStorage, level: number): Promise<ModeRuntime> {
  const ready = runtimes.get(owner);
  if (ready) return Promise.resolve(ready);
  let pending = loading.get(owner);
  if (!pending) {
    pending = (async () => {
      const stored = (await storage.get([MODE_KEY])).get(MODE_KEY);
      const state = decodeModeState(stored, level);
      const worlds = new Map<string, ModeWorld>();
      const ids = state.competition?.competitors.map((c) => c.participantId) ?? [];
      if (ids.length) {
        const values = await storage.get(ids.map(worldKey));
        for (const id of ids) {
          const world = values.get(worldKey(id));
          if (isWorld(world)) worlds.set(id, world);
        }
      }
      const runtime = { state, worlds };
      runtimes.set(owner, runtime);
      loading.delete(owner);
      return runtime;
    })();
    pending.catch(() => loading.delete(owner));
    loading.set(owner, pending);
  }
  return pending;
}

// The state and any changed worlds go in one atomic multi-key write; memory
// changes only after storage accepted it.
export async function saveMode(
  runtime: ModeRuntime,
  storage: RoomStorage,
  state: ModeState,
  worlds: Record<string, ModeWorld> = {},
) {
  const entries: Record<string, unknown> = { [MODE_KEY]: state };
  for (const [id, world] of Object.entries(worlds)) entries[worldKey(id)] = world;
  await storage.put(entries);
  runtime.state = state;
  for (const [id, world] of Object.entries(worlds)) runtime.worlds.set(id, world);
}
