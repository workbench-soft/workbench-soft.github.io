import type { LocalDraftController, LocalEditorHooks } from './local-editor-controller.ts';
import type { OpenLocalEditorStorage } from './local-editor-write.ts';

export async function refreshLocalEditor(
  controller: LocalDraftController,
  open: OpenLocalEditorStorage,
  hooks: LocalEditorHooks,
) {
  if (controller.blocked) return;
  const db = await open();
  try {
    const current = await db.read(controller.draft.id);
    if (!current) throw new Error('Local project was removed.');
    if (controller.blocked || current.revision <= controller.draft.revision) return;
    controller.busy = true;
    controller.draft = current;
    hooks.changed();
    try {
      await hooks.apply(current);
      hooks.status('local-saved');
    } finally {
      controller.busy = false;
      hooks.changed();
    }
  } finally {
    db.close();
  }
}
