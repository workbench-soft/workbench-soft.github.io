import { Fragment, h, render } from 'preact';
import { MissionVictory } from '../components/kinetic/MissionVictory.tsx';
import { RunOutcomeNotice } from '../components/kinetic/RunOutcomeNotice.tsx';
import { victoryModel } from './victory-model.ts';
import { runOutcome } from './run-outcome-model.ts';
import type { EditorState } from './state.ts';
import { simulationAction } from './transport-ui.ts';
import { chooseLevel } from './actions.ts';
import { el } from './dom.ts';
import { unskipMission } from './campaign-skips.ts';

const rendered = new WeakMap<EditorState, string>();
const click = (id: string) => document.getElementById(id)?.click();
const canInvite = () => !document.getElementById('share')?.matches(':disabled');

export function updateVictory(s: EditorState) {
  const model = victoryModel(s);
  const outcome = runOutcome(s);
  const key = JSON.stringify([model, outcome]);
  if (rendered.get(s) === key) return;
  if (model?.par !== undefined) unskipMission(model.level);
  render(
    h(Fragment, null, [
      h(MissionVictory, {
        model,
        onReplay: () => simulationAction(s, 'play'),
        onNext: (level) => {
          const current = victoryModel(s);
          if (current?.canAdvance && current.next === level) chooseLevel(s, level);
        },
        onMap: () => click('campaign-open'),
        onInvite: () => canInvite() && click('share'),
      }),
      h(RunOutcomeNotice, { outcome }),
    ]),
    el('victory-panel'),
  );
  rendered.set(s, key);
}
