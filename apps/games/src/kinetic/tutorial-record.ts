import { isLang } from '../shared/langs.ts';
import { WORLD } from '../shared/machine.ts';
import { isCommandId } from '../shared/machine-edit-envelope.ts';
import { privateRoom } from './room-address.ts';
import { TUTORIAL_STEPS } from './tutorial-steps.ts';
import type { TutorialDestination, TutorialPlatform, TutorialRecord } from './tutorial-types.ts';

const object = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);
const finite = (value: unknown, limit: number): value is number =>
  typeof value === 'number' && Number.isFinite(value) && Math.abs(value) <= limit;

export function tutorialDestination(value: unknown): TutorialDestination | undefined {
  if (!object(value) || typeof value.id !== 'string') return;
  if (value.kind === 'draft' && isCommandId(value.id)) return { kind: 'draft', id: value.id };
  if (value.kind === 'room' && (privateRoom(value.id) || /^[a-f0-9]{24}$/.test(value.id)))
    return { kind: 'room', id: value.id };
}

function platform(value: unknown): TutorialPlatform | undefined {
  if (
    !object(value) ||
    typeof value.id !== 'string' ||
    !/^[a-zA-Z0-9-]{1,48}$/.test(value.id) ||
    !finite(value.x, WORLD) ||
    !finite(value.y, WORLD) ||
    !finite(value.a, 10000)
  )
    return;
  return { id: value.id, x: value.x, y: value.y, a: value.a };
}

export function decodeTutorial(value: unknown): TutorialRecord | undefined {
  if (
    !object(value) ||
    value.schemaVersion !== 1 ||
    typeof value.room !== 'string' ||
    !privateRoom(value.room) ||
    !isLang(value.language) ||
    typeof value.active !== 'boolean' ||
    (value.resetArmed !== undefined && typeof value.resetArmed !== 'boolean') ||
    typeof value.index !== 'number' ||
    !Number.isSafeInteger(value.index) ||
    value.index < 0 ||
    value.index > TUTORIAL_STEPS.length ||
    typeof value.achieved !== 'boolean' ||
    (value.index === TUTORIAL_STEPS.length && value.achieved) ||
    !Array.isArray(value.outcomes) ||
    value.outcomes.length !== value.index ||
    !Array.from(value.outcomes).every((outcome) => outcome === 'done' || outcome === 'skipped')
  )
    return;
  const selected = value.platform === undefined ? undefined : platform(value.platform);
  const returnTo = value.returnTo === undefined ? undefined : tutorialDestination(value.returnTo);
  if ((value.platform !== undefined && !selected) || (value.returnTo !== undefined && !returnTo)) return;
  return {
    schemaVersion: 1,
    room: value.room,
    language: value.language,
    active: value.active,
    index: value.index,
    achieved: value.achieved,
    outcomes: [...value.outcomes],
    ...(selected && { platform: selected }),
    ...(value.resetArmed !== undefined && { resetArmed: value.resetArmed }),
    ...(returnTo && { returnTo }),
  };
}
