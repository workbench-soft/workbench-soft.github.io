import { decodeTutorial } from './tutorial-record.ts';
import { TUTORIAL_STEPS } from './tutorial-steps.ts';
import { learningPlatform, tutorialStepAchieved } from './tutorial-objectives.ts';
import type { TutorialDestination, TutorialLanguage, TutorialObservation, TutorialRecord } from './tutorial-types.ts';

export function newTutorial(room: string, language: TutorialLanguage = 'en', returnTo?: TutorialDestination) {
  const record = decodeTutorial({
    schemaVersion: 1,
    room,
    language,
    active: true,
    index: 0,
    achieved: false,
    outcomes: [],
    returnTo,
  });
  if (!record) throw new Error('Invalid tutorial workshop.');
  return record;
}

export function observeTutorial(record: TutorialRecord, observation: TutorialObservation): TutorialRecord {
  if (!record.active || record.achieved || record.index === TUTORIAL_STEPS.length || !ready(record, observation))
    return record;
  const step = TUTORIAL_STEPS[record.index];
  const part = ['platform', 'move', 'rotate'].includes(step) ? learningPlatform(record, observation) : undefined;
  const edit = observation.phase === 'edit';
  if (step === 'reset' && !edit && !record.resetArmed) return { ...record, resetArmed: true };
  if (edit && (step === 'move' || step === 'rotate') && part && part.id !== record.platform?.id) {
    const { id, x, y, a } = part;
    return { ...record, platform: { id, x, y, a } };
  }
  const achieved = tutorialStepAchieved(step, record, observation, part);
  if (!achieved) return record;
  const platform = part && { id: part.id, x: part.x, y: part.y, a: part.a };
  return { ...record, achieved, ...(step === 'platform' && platform && { platform }) };
}

function ready(record: TutorialRecord, observation: TutorialObservation) {
  return observation.room === record.room && observation.connected && observation.committed && observation.level === -1;
}

export function nextTutorial(record: TutorialRecord, observation: TutorialObservation, skip = false): TutorialRecord {
  if (
    !record.active ||
    record.index === TUTORIAL_STEPS.length ||
    observation.room !== record.room ||
    (!record.achieved && !skip)
  )
    return record;
  const index = record.index + 1;
  const next: TutorialRecord = {
    ...record,
    index,
    achieved: false,
    outcomes: [...record.outcomes, record.achieved ? 'done' : 'skipped'],
  };
  if (TUTORIAL_STEPS[index] === 'reset') next.resetArmed = ready(record, observation) && observation.phase !== 'edit';
  if (ready(record, observation) && (TUTORIAL_STEPS[index] === 'move' || TUTORIAL_STEPS[index] === 'rotate')) {
    const part = learningPlatform(record, observation);
    if (part) next.platform = { id: part.id, x: part.x, y: part.y, a: part.a };
  }
  return next;
}
