import { h, render } from 'preact';
import { MissionVictory } from '../components/kinetic/MissionVictory.tsx';
import { victoryModel } from './victory-model.ts';
import type { EditorState } from './state.ts';
import { simulationAction } from './transport-ui.ts';
import { chooseLevel } from './actions.ts';
import { el } from './dom.ts';

const rendered = new WeakMap<EditorState, string>();

export function updateVictory(s: EditorState) {
  const model = victoryModel(s);
  const key = JSON.stringify(model);
  if (rendered.get(s) === key) return;
  render(
    h(MissionVictory, {
      model,
      onReplay: () => simulationAction(s, 'play'),
      onNext: (level) => {
        const current = victoryModel(s);
        if (current?.canAdvance && current.next === level) chooseLevel(s, level);
      },
    }),
    el('victory-panel'),
  );
  rendered.set(s, key);
}
