import type { Part } from '../shared/machine.ts';
import type { TutorialStep } from './tutorial-steps.ts';
import type { TutorialObservation, TutorialRecord } from './tutorial-types.ts';

export function learningPlatform(record: TutorialRecord, observation: TutorialObservation) {
  const parts = observation.design.parts;
  return (
    parts.find((part) => part.kind === 'beam' && part.id === record.platform?.id) ??
    parts.find((part) => part.kind === 'beam')
  );
}

function motorConnected({ design: { parts, links } }: TutorialObservation) {
  return (
    parts.some((part) => part.id === 'tutorial-switch' && part.kind === 'manualSwitch') &&
    parts.some((part) => part.id === 'tutorial-motor' && part.kind === 'switchedWheel') &&
    links.some(
      (link) => link.from === 'tutorial-switch' && link.to === 'tutorial-motor' && (!link.type || link.type === 'wire'),
    )
  );
}

export function tutorialStepAchieved(
  step: TutorialStep,
  record: TutorialRecord,
  observation: TutorialObservation,
  part?: Part,
) {
  const edit = observation.phase === 'edit';
  switch (step) {
    case 'inventory':
      return edit && observation.placement === 'beam';
    case 'platform':
      return edit && !!part;
    case 'ball':
      return edit && observation.design.parts.some((item) => item.kind === 'ball');
    case 'move':
      return edit && !!part && !!record.platform && (part.x !== record.platform.x || part.y !== record.platform.y);
    case 'rotate':
      return edit && !!part && !!record.platform && part.a !== record.platform.a;
    case 'run':
      return observation.phase === 'running';
    case 'pause':
      return observation.phase === 'paused';
    case 'reset':
      return !!record.resetArmed && edit;
    case 'connect':
      return edit && motorConnected(observation);
    case 'debug':
      return (
        observation.phase === 'running' &&
        motorConnected(observation) &&
        observation.signals.has('tutorial-switch') &&
        observation.signals.has('tutorial-motor')
      );
    case 'invite':
      return observation.invitationRoom === record.room;
  }
}
