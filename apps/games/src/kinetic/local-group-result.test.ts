import { describe, expect, it, vi } from 'vitest';
import { localGroupSetup } from './local-group-test-support.ts';
import { copyCommand } from './group-actions-test-support.ts';
import { editDraft } from './local-draft-record.ts';
import { LocalDraftController } from './local-editor-controller.ts';
import { openLocalDrafts } from './local-draft-storage.ts';
import { applyLocalDraft } from './local-editor-state.ts';
import { setLocalController } from './local-edit-session.ts';
import { rememberLocalGroupCopies, settleLocalGroupCopies } from './local-group-result.ts';
import { replaceSelection, selectionIds, selectOnly } from './selection-state.ts';

vi.mock('./inspector.ts', () => ({ setTool: vi.fn<() => void>() }));
vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));

async function applied() {
  const result = await localGroupSetup();
  const { s, draft, controller } = result;
  const command = copyCommand();
  rememberLocalGroupCopies(s, command);
  const saved = editDraft(draft, command, 2)!;
  controller.draft = saved;
  applyLocalDraft(s, saved);
  return { ...result, command, saved };
}

describe('Local copy selection identity', () => {
  it('selects the exact applied copies once without a fabricated server acknowledgement', async () => {
    const { s, command, saved, db } = await applied();
    expect(selectionIds(s)).toEqual(['a', 'b']);
    expect(settleLocalGroupCopies(s, saved, command)).toBe(true);
    expect(selectionIds(s)).toEqual(['copy-a', 'copy-b']);
    expect(settleLocalGroupCopies(s, saved, command)).toBe(false);
    db.close();
  });

  it('ignores stale project, session, sender, revision and changed selection completions', async () => {
    type Setup = Awaited<ReturnType<typeof applied>>;
    for (const change of [
      ({ s }: Setup) => Object.assign(s, { room: 'local-another-project' }),
      ({ controller }: Setup) => {
        controller.draft = { ...controller.draft, id: crypto.randomUUID() };
      },
      ({ s, saved, factory, hooks }: Setup) => {
        setLocalController(s, new LocalDraftController(saved, () => openLocalDrafts(factory), hooks));
      },
      ({ s }: Setup) => {
        s.localSend = () => true;
      },
      ({ s }: Setup) => {
        s.revision!.rev++;
      },
      ({ controller }: Setup) => {
        controller.draft = { ...controller.draft, revision: 2 };
      },
      ({ s }: Setup) => {
        selectOnly(s, 'c');
        replaceSelection(s, ['a', 'b']);
      },
    ]) {
      const setup = await applied();
      change(setup);
      expect(settleLocalGroupCopies(setup.s, setup.saved, setup.command)).toBe(false);
      expect(selectionIds(setup.s)).toEqual(['a', 'b']);
      setup.db.close();
    }
  });

  it('does not invent selection intent for a reloaded saved project', async () => {
    const { s, controller, draft, db } = await localGroupSetup();
    const command = copyCommand();
    const saved = editDraft(draft, command, 2)!;
    controller.draft = saved;
    applyLocalDraft(s, saved);
    selectOnly(s, 'c');
    expect(settleLocalGroupCopies(s, saved, command)).toBe(false);
    expect(selectionIds(s)).toEqual(['c']);
    db.close();
  });
});
