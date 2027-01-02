import { h, render } from 'preact';
import { MissionVictory } from '../components/kinetic/MissionVictory.tsx';
import { victoryModel } from './victory-model.ts';
import type { EditorState } from './state.ts';
import { simulationAction } from './transport-ui.ts';
import { chooseLevel } from './actions.ts';
import { el } from './dom.ts';
import { unskipMission } from './campaign-skips.ts';
import { menuCopy } from './menu-copy.ts';

const rendered = new WeakMap<EditorState, string>();
const click = (id: string) => document.getElementById(id)?.click();
const canInvite = () => !document.getElementById('share')?.matches(':disabled');

export function updateVictory(s: EditorState) {
  const model = victoryModel(s);
  const key = JSON.stringify(model);
  if (rendered.get(s) === key) return;
  if (model?.par !== undefined) unskipMission(model.level);
  render(
    h(MissionVictory, {
      model,
      onReplay: () => simulationAction(s, 'play'),
      onNext: (level) => {
        const current = victoryModel(s);
        if (current?.canAdvance && current.next === level) chooseLevel(s, level, 'victory');
      },
      onMap: () => click(document.body.classList.contains('kinetic-focused') ? 'kinetic-home' : 'campaign-open'),
      mapLabel: document.body.classList.contains('kinetic-focused') ? menuCopy().home : undefined,
      onInvite: () => canInvite() && click('share'),
    }),
    el('victory-panel'),
  );
  rendered.set(s, key);
}
