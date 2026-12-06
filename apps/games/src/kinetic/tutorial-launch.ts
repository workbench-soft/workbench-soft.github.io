import type { EditorState } from './state.ts';
import type { TutorialDestination, TutorialLanguage, TutorialRecord } from './tutorial-types.ts';
import { decodeTutorial, tutorialDestination } from './tutorial-record.ts';
import { tutorialSandbox } from './tutorial-sandbox.ts';
import { forkPrivateRoom } from './private-room-api.ts';
import { newTutorial } from './tutorial-model.ts';
import { roomLink } from './room-address.ts';
import { draftLink, draftId } from './local-route.ts';
import { tutorialCanLeave } from './tutorial-observation.ts';
import { browserStorage } from './library-preferences.ts';
import { saveTutorialProgress } from './tutorial-browser-storage.ts';
import { captureView, VIEW_KEY } from './view-preferences.ts';

export function tutorialReturnTarget(s: EditorState): TutorialDestination | undefined {
  const draft = draftId(new URL(location.href));
  return tutorialDestination(draft ? { kind: 'draft', id: draft } : { kind: 'room', id: s.room });
}

export function tutorialDestinationUrl(destination: TutorialDestination, current: URL) {
  const safe = tutorialDestination(destination);
  if (!safe) throw new Error('Invalid tutorial destination.');
  const base = new URL(current.pathname, current.origin);
  return safe.kind === 'draft' ? draftLink(base, safe.id) : roomLink(base, safe.id);
}

export function leaveTutorial(s: EditorState, destination: TutorialDestination) {
  if (!tutorialCanLeave(s)) throw new Error('Wait for saved edits and pause the simulation before leaving.');
  location.assign(tutorialDestinationUrl(destination, new URL(location.href)));
}

export function resumeTutorial(s: EditorState, record: TutorialRecord) {
  if (!tutorialCanLeave(s)) throw new Error('Wait for saved edits and pause the simulation before resuming.');
  const active = decodeTutorial({ ...record, active: true });
  if (!active) throw new Error('Invalid tutorial progress.');
  const next = tutorialDestinationUrl({ kind: 'room', id: active.room }, new URL(location.href));
  if (!saveTutorialProgress(active).available)
    throw new Error('Browser storage is unavailable. Your current workshop is unchanged.');
  location.assign(next);
}

export async function launchTutorial(
  s: EditorState,
  language: TutorialLanguage,
  previous?: TutorialRecord,
  current: () => boolean = () => true,
) {
  if (!current()) return;
  if (!tutorialCanLeave(s)) throw new Error('Wait for saved edits and pause the simulation before starting.');
  const returnTo = previous?.room === s.room ? previous.returnTo : tutorialReturnTarget(s);
  const room = await forkPrivateRoom(tutorialSandbox());
  if (!current()) return;
  // The old workshop may change while the request is in flight; never navigate with an unsaved edit.
  if (!tutorialCanLeave(s)) throw new Error('The workshop changed. Finish saving, then try again.');
  const stored = saveTutorialProgress(newTutorial(room, language, returnTo));
  if (!stored.available) throw new Error('Browser storage is unavailable. Your current workshop is unchanged.');
  try {
    browserStorage()?.setItem(VIEW_KEY, JSON.stringify(captureView(s)));
  } catch {
    // View preferences do not affect the saved workshop or tutorial's safety.
  }
  const next = tutorialDestinationUrl({ kind: 'room', id: room }, new URL(location.href));
  next.hash = 'learn';
  location.assign(next);
}
