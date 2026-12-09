import { vi } from 'vitest';
import { registerPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import { createSharedRoomCoordinator } from './room-coordinator';
import { coordinatorFixture } from './room-coordinator-fixture';
import { v3RestoreServiceFixture } from './room-v3-restore-service-fixture';
import { openV3MembershipStorage } from './room-v3-membership-storage';
import { v2Id } from './document-v2-fixture';
import type { SharedEditorPort } from './editor-port';
import type { V3Membership } from './room-v3-membership-types';
import type { SharedRoomRole } from './shared-room-types';

export async function coordinatorGenerationFixture(role: SharedRoomRole, enabled = true) {
  const f = await v3RestoreServiceFixture(role);
  const legacy = coordinatorFixture();
  const target = new EventTarget() as Document;
  const storage = await openV3MembershipStorage(f.options.journalName + ':memberships');
  const record: V3Membership = {
    ...f.options.credential,
    id: v2Id(81),
    origin: f.options.origin!,
    name: 'Shared artwork',
    identity: { name: 'Painter', color: '#3260cc' },
    member: f.retained.member,
    epoch: 2,
    revision: 4,
    initialized: true,
    updatedAt: Date.now(),
  };
  await storage.save(record);
  let busy = false;
  const detach = vi.fn<() => void>();
  const exportProject = vi.fn<() => void>();
  const attachV3 = vi.fn<NonNullable<SharedEditorPort['attachV3']>>(async (_projection, _commands, guard) => {
    guard();
    return { replace: async () => {}, refresh: () => {}, detach };
  });
  registerPaintPort(target, 'collaboration-editor', {
    attachV3,
    busy: () => busy,
    prepare: async () => {},
    exportProject,
  });
  registerPaintPort(target, 'sharing-source', {});
  const deletions: unknown[] = [];
  const networkRequests: string[] = [];
  const fetch: typeof globalThis.fetch = async (input, init) => {
    networkRequests.push((init?.method ?? 'GET') + ' ' + new URL(String(input)).pathname);
    if (init?.method !== 'DELETE') return f.options.fetch!(input, init);
    deletions.push({ path: new URL(String(input)).pathname, body: JSON.parse(String(init.body)) });
    if (role !== 'owner') return new Response(null, { status: 403 });
    f.listing.retained = [];
    return new Response(null, { status: 204 });
  };
  const coordinator = await createSharedRoomCoordinator({
    target,
    api: legacy.api,
    storage: legacy.storage,
    locks: legacy.locks,
    v3: {
      ...(enabled ? { enableGenerations: true as const } : {}),
      storage,
      fetch,
      websocket: f.options.websocket,
      journalName: f.options.journalName,
      assetDatabase: f.options.assetDatabase,
    },
  });
  return {
    ...f,
    coordinator,
    target,
    exportProject,
    storage,
    record,
    attachV3,
    detach,
    deletions,
    networkRequests,
    legacy,
    busy: (value: boolean) => {
      busy = value;
    },
    async close() {
      await coordinator.dispose();
      storage.close();
      f.close();
    },
  };
}
