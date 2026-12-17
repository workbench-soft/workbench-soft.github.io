import type { EditorState } from './state.ts';
import { updateFeedback } from './feedback-ui.ts';
import { localProjectCopy } from './local-project-copy.ts';

type Controller = { blocked: boolean; submit(value: object): boolean };
type Simulation = { blocked: boolean; dispatch(value: object): boolean };
export function localEditorSender(
  s: EditorState,
  controller: Controller,
  simulation: Simulation,
  ready: () => boolean,
) {
  return (value: object) => {
    if ('t' in value && value.t === 'cursor') return true;
    if (!ready() || controller.blocked || simulation.blocked) {
      updateFeedback('notice', localProjectCopy().finishContinue);
      return false;
    }
    if (simulation.dispatch(value)) return true;
    if (s.phase !== 'edit' && !('t' in value && value.t === 'reset-mission')) {
      updateFeedback('notice', localProjectCopy().resetFirst);
      return false;
    }
    return controller.submit(value);
  };
}
