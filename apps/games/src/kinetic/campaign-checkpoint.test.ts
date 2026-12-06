import { IDBFactory } from 'fake-indexeddb';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { levelBlueprint } from '../shared/machine-levels.ts';
import { saveCampaignCheckpoint } from './campaign-checkpoint.ts';
import { openBackups } from './blueprint-backup-storage.ts';
import type { EditorState } from './state.ts';

afterEach(() => vi.unstubAllGlobals());
const state = () =>
  ({ connected: true, revision: { rev: 4, editProtocol: 1 }, level: -3, design: levelBlueprint(-3) }) as EditorState;

describe('W05 design checkpoints', () => {
  it('stores independent portable snapshots in the existing backup store', async () => {
    vi.stubGlobal('indexedDB', new IDBFactory());
    const events = new EventTarget();
    vi.stubGlobal('window', events);
    const changed = vi.fn<() => void>();
    events.addEventListener('kinetic-backups-updated', changed);
    const editor = state();
    await saveCampaignCheckpoint(editor);
    const expected = structuredClone(editor.design);
    editor.design.parts[0].x += 20;
    await saveCampaignCheckpoint(editor);
    const db = await openBackups();
    try {
      const saved = await db.list();
      expect(saved).toHaveLength(2);
      expect(saved.some((entry) => JSON.stringify(entry.backup.design) === JSON.stringify(expected))).toBe(true);
      expect(saved.every((entry) => entry.backup.level === -3 && !('won' in entry.backup))).toBe(true);
      expect(changed).toHaveBeenCalledTimes(2);
    } finally {
      db.close();
    }
  });

  it('requires an authoritative connected editor snapshot', async () => {
    await expect(saveCampaignCheckpoint({ ...state(), connected: false } as EditorState)).rejects.toThrow(
      'Connect as an editor',
    );
    await expect(saveCampaignCheckpoint({ ...state(), revision: undefined } as EditorState)).rejects.toThrow(
      'Connect as an editor',
    );
    await expect(saveCampaignCheckpoint({ ...state(), member: { role: 'viewer' } } as EditorState)).rejects.toThrow(
      'Connect as an editor',
    );
  });
});
