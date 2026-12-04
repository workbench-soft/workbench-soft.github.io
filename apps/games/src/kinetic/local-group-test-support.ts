import { IDBFactory } from 'fake-indexeddb';
import { vi } from 'vitest';
import type { Command } from '../shared/machine-commands.ts';
import { actionState } from './group-actions-test-support.ts';
import { backup } from './local-editor-test-fixtures.ts';
import { openLocalDrafts, type LocalDraftStorage } from './local-draft-storage.ts';
import { LocalDraftController } from './local-editor-controller.ts';
import type { LocalDraft } from './local-draft-record.ts';
import { setLocalController } from './local-edit-session.ts';
import { applyLocalDraft } from './local-editor-state.ts';
import { forgetLocalGroupCopies, settleLocalGroupCopies } from './local-group-result.ts';
import { rememberSaveStatus } from './save-status-state.ts';
import type { SaveStatus } from './save-status.ts';
import type { SoundEffects } from './sound.ts';

export async function localGroupSetup(failSave = false) {
  const factory = new IDBFactory();
  const db = await openLocalDrafts(factory);
  const s = actionState();
  const draft = await db.create({ ...backup(), design: s.design });
  Object.assign(s, {
    room: 'local-' + draft.id,
    member: undefined,
    signals: new Set<string>(),
    selectedLink: '',
    sound: { sync: vi.fn<SoundEffects['sync']>(), effect: vi.fn<SoundEffects['effect']>() },
  });
  applyLocalDraft(s, draft);
  rememberSaveStatus(s, 'local-saved');
  const hooks = {
    apply: vi.fn<(value: LocalDraft) => Promise<void> | void>((value) => applyLocalDraft(s, value)),
    committed: vi.fn<(value: LocalDraft, command: Command) => void>((value, command) => {
      settleLocalGroupCopies(s, value, command);
    }),
    status: vi.fn<(status: SaveStatus) => void>((status) => {
      rememberSaveStatus(s, status);
      if (status !== 'local-saving') forgetLocalGroupCopies(s);
    }),
    notice: vi.fn<(message: string) => void>(),
    changed: vi.fn<() => void>(),
  };
  const open = async () => {
    const storage = await openLocalDrafts(factory);
    if (failSave)
      storage.edit = vi
        .fn<LocalDraftStorage['edit']>()
        .mockRejectedValue(new DOMException('Quota', 'QuotaExceededError'));
    return storage;
  };
  const controller = new LocalDraftController(draft, open, hooks);
  setLocalController(s, controller);
  s.localSend = (value) => controller.submit(value);
  vi.mocked(s.send).mockImplementation((value) => s.localSend!(value));
  return { s, draft, db, factory, controller, hooks };
}
