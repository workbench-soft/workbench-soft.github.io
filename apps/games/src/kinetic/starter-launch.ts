import { libraryEntryCopy } from './library-entry-copy.ts';
import type { EditorState } from './state.ts';
import { starterBlueprint, type StarterExample } from './starter-examples.ts';
import { forkPrivateRoom } from './private-room-api.ts';
import { tutorialCanLeave } from './tutorial-observation.ts';
import { tutorialDestinationUrl } from './tutorial-launch.ts';
import { browserStorage } from './library-preferences.ts';
import { captureView, VIEW_KEY } from './view-preferences.ts';
import { markTogether } from './together-launch.ts';

export async function openStarterWorkshop(
  editor: EditorState,
  example: StarterExample | 'blank',
  current: () => boolean,
  together = false,
) {
  if (!current() || !tutorialCanLeave(editor)) throw new Error('Workshop is still saving.');
  const blueprint =
    example === 'blank'
      ? { ...starterBlueprint('gravity'), name: libraryEntryCopy().sandbox, design: { parts: [], links: [] } }
      : starterBlueprint(example);
  const room = await forkPrivateRoom(blueprint);
  if (!current()) return;
  if (!tutorialCanLeave(editor)) throw new Error('Workshop changed while opening.');
  try {
    browserStorage()?.setItem(VIEW_KEY, JSON.stringify(captureView(editor)));
  } catch {
    // View preferences are optional; the new private workshop is already saved.
  }
  const next = tutorialDestinationUrl({ kind: 'room', id: room }, new URL(location.href));
  next.hash = 'sample-' + example;
  if (together) markTogether(room);
  location.assign(next);
}
