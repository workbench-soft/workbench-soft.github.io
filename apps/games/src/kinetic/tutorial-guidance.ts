import type { EditorState } from './state.ts';
import type { TutorialRecord } from './tutorial-types.ts';
import { TUTORIAL_STEPS } from './tutorial-steps.ts';
import { learningPlatform } from './tutorial-objectives.ts';
import { tutorialObservation } from './tutorial-observation.ts';

export function tutorialRecovery(s: EditorState, record: TutorialRecord) {
  if (record.achieved) return;
  const step = TUTORIAL_STEPS[record.index];
  if (['inventory', 'platform', 'ball', 'move', 'rotate', 'connect'].includes(step) && s.phase !== 'edit')
    return 'resetFirst';
  if (step === 'platform' && s.placement !== 'beam') return 'choosePlatform';
  if (step === 'pause' && s.phase !== 'running' && s.phase !== 'paused')
    return s.phase === 'edit' ? 'runFirst' : 'resetFirst';
  if (step === 'reset' && s.phase === 'edit' && !record.resetArmed) return 'runFirst';
  if ((step === 'move' || step === 'rotate') && !learningPlatform(record, tutorialObservation(s)))
    return 'missingPlatform';
  if (
    (step === 'connect' || step === 'debug') &&
    (!s.design.parts.some((p) => p.id === 'tutorial-switch' && p.kind === 'manualSwitch') ||
      !s.design.parts.some((p) => p.id === 'tutorial-motor' && p.kind === 'switchedWheel'))
  )
    return 'missingStarter';
  if (step === 'debug') {
    const wire = s.design.links.some(
      (link) => link.from === 'tutorial-switch' && link.to === 'tutorial-motor' && (!link.type || link.type === 'wire'),
    );
    if (!wire) return s.phase === 'edit' ? 'wireFirst' : 'resetFirst';
    if (!['edit', 'running'].includes(s.phase)) return s.phase === 'paused' ? 'runFirst' : 'resetFirst';
    if (s.phase === 'edit' && s.design.parts.find((p) => p.id === 'tutorial-switch')?.switchOn) return 'runFirst';
  }
}
