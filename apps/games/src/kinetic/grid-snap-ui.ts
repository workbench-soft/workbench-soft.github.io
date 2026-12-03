import { h, render } from 'preact';
import { GridSnap } from '../components/kinetic/GridSnap.tsx';
import { browserStorage } from './library-preferences.ts';
import { readGridStep, saveGridStep } from './grid-snap.ts';
import { el } from './dom.ts';
import type { EditorState } from './state.ts';

export function bindGridSnap(s: EditorState) {
  s.gridStep = readGridStep(browserStorage());
  const mount = el('grid-snap-panel');
  const update = () =>
    render(
      h(GridSnap, {
        step: s.gridStep,
        onChange: (step) => {
          s.gridStep = step;
          saveGridStep(step, browserStorage());
          s.invalidate();
          update();
        },
      }),
      mount,
    );
  update();
}
