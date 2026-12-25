import { getPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { openRoomV3Session, type RoomV3Session } from './room-v3-session';
import type { V3SessionOptions } from './room-v3-session-types';
import type { SharedEditorPort, SharedEditorV3Lease, SharedRole } from './editor-port';
import type { RoomV3State } from './room-v3-state';
import { createV3EditorCommands } from './room-v3-editor-commands';
import { createV3EditorLeave } from './room-v3-editor-leave';
import { publishEditorStatus } from './editor-status';
import { v3EditorStatus } from './room-v3-editor-status';
import { attachV3EditorPresence } from './room-v3-editor-presence';
import type { PresenceIdentity } from './presence-types';
import { createV3EditorRasterTarget } from './room-v3-editor-raster-target';

export async function connectRoomV3Editor(
  options: Omit<V3SessionOptions, 'publish'> & {
    target: EventTarget;
    identity?: PresenceIdentity;
    onError: (error: unknown) => void;
    onLeave?: () => void | Promise<void>;
  },
) {
  if (options.consent !== true) throw new Error('Shared editing requires consent.');
  const port = getPaintPort(options.target, 'collaboration-editor') as SharedEditorPort | undefined;
  if (!port?.attachV3) throw new Error('The editor does not support shared corrections.');
  await port.prepare?.();
  let lease: SharedEditorV3Lease | undefined, state: RoomV3State | undefined;
  let presentation: ReturnType<typeof publishEditorStatus> | undefined;
  let presence: ReturnType<typeof attachV3EditorPresence>;
  let session!: RoomV3Session;
  const raster = createV3EditorRasterTarget();
  const { closing, leave } = createV3EditorLeave(
    () => ({ session, presence, lease, presentation }),
    () => options.onLeave?.(),
  );
  const guard = () => {
    if (closing()) throw new Error('Shared editor attachment has ended.');
    options.assertActive();
  };
  const restore = async () => {
    if (!closing()) await lease?.restore?.(guard).catch(options.onError);
  };
  const commands = createV3EditorCommands({
    session: () => session,
    role: (): SharedRole => (state && state.member.expiresAt > Date.now() ? state.member.role : 'viewer'),
    epoch: options.epoch,
    busy: port.busy,
    resize: options.enableCheckpoints,
    failed: options.onError,
    ...(port.rasterV3
      ? { rasterTarget: raster.allowed, released: raster.release, layers: raster.layers, restore }
      : {}),
  });
  session = await openRoomV3Session({
    ...options,
    assertActive: guard,
    async publish(projection, next) {
      guard();
      if (!lease) {
        state = next;
        lease = await port.attachV3!(projection, commands, guard);
        guard();
        presentation = publishEditorStatus(options.target, v3EditorStatus(session.status(), next), {
          leave,
          exportProject: port.exportProject,
        });
      } else if (next.revision !== state?.revision || projection.raster !== raster.shown()) {
        await raster.strokeEnds(projection, port.busy, guard);
        await raster.project(() => lease!.replace(projection, guard));
      }
      guard();
      state = next;
      raster.accept(projection, next);
      lease.refresh();
    },
    changed(status) {
      if (closing()) return;
      if (state) presentation?.update(v3EditorStatus(status, state));
      lease?.refresh();
      options.changed?.(status);
    },
  });
  try {
    await session.connect();
    guard();
    presence = attachV3EditorPresence(options.target, options.identity, session);
    return { session, leave, member: () => state?.member };
  } catch (error) {
    await leave();
    throw error;
  }
}
