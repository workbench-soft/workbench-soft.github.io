import type { EditorState } from './state.ts';
import type { TutorialRecord } from './tutorial-types.ts';
import { TUTORIAL_STEPS } from './tutorial-steps.ts';
import { openContainingDetails } from './inspector-reveal.ts';
import { revealPanel, closeCompactPanels } from './panel-ui.ts';
import { learningPlatform } from './tutorial-objectives.ts';
import { tutorialObservation } from './tutorial-observation.ts';
import { selectOnly } from './selection-state.ts';
import { inspector } from './inspector.ts';
import { tutorialRecovery } from './tutorial-guidance.ts';

const highlighted = new WeakMap<EditorState, HTMLElement>();
const selectors = {
  inventory: '[data-kind="beam"]',
  platform: '#place-center',
  ball: '[data-kind="ball"]',
  move: '#move-down',
  rotate: '#rotate-right',
  run: '#play',
  pause: '#pause',
  reset: '#reset',
  connect: '#connect-selected',
  debug: '#part-setting',
  invite: '#share',
};

export function clearTutorialTarget(s: EditorState) {
  highlighted.get(s)?.classList.remove('tutorial-highlight');
  highlighted.delete(s);
}

export function highlightTutorialTarget(s: EditorState, record?: TutorialRecord) {
  clearTutorialTarget(s);
  const step = record && TUTORIAL_STEPS[record.index];
  if (!step) return;
  const target = document.querySelector<HTMLElement>(selectors[step]);
  if (!target?.getClientRects().length) return;
  target.classList.add('tutorial-highlight');
  highlighted.set(s, target);
}

export function showTutorialTarget(s: EditorState, record: TutorialRecord) {
  let step = TUTORIAL_STEPS[record.index];
  if (!step) return;
  const recovery = tutorialRecovery(s, record);
  if (recovery === 'runFirst' || recovery === 'resetFirst') {
    closeCompactPanels();
    document.getElementById(recovery === 'runFirst' ? 'play' : 'reset')?.focus();
    return;
  }
  if (recovery === 'choosePlatform' || (recovery === 'missingPlatform' && s.placement !== 'beam')) {
    revealPanel('library');
    document.querySelector<HTMLElement>('[data-kind="beam"]')?.focus();
    return;
  }
  if (recovery === 'missingPlatform') step = 'platform';
  if (recovery === 'wireFirst') step = 'connect';
  if (recovery === 'missingStarter') {
    document.getElementById('tutorial-help')?.click();
    return;
  }
  if (step === 'inventory' || step === 'ball') revealPanel('library');
  else if (['run', 'pause', 'reset'].includes(step)) closeCompactPanels();
  else if (step !== 'invite') revealPanel('inspector');
  if (step === 'move' || step === 'rotate' || step === 'connect' || step === 'debug') {
    const part =
      step === 'move' || step === 'rotate'
        ? learningPlatform(record, tutorialObservation(s))?.id
        : step === 'connect' && s.firstLink === 'tutorial-switch'
          ? 'tutorial-motor'
          : 'tutorial-switch';
    if (part && s.design.parts.some((item) => item.id === part)) {
      selectOnly(s, part);
      inspector(s);
    }
  }
  if (step === 'invite') document.getElementById('share')?.click();
  let target = document.querySelector<HTMLElement>(selectors[step]);
  if (target?.closest('#inspector-panel')) openContainingDetails(target);
  if (!target?.getClientRects().length) {
    const fallback = step === 'inventory' || step === 'ball' ? 'parts-search' : 'part-picker';
    target = document.getElementById(fallback);
  }
  target?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  target?.focus({ preventScroll: true });
  highlightTutorialTarget(s, record);
}
