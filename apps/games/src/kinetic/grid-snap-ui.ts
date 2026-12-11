import { h, render } from 'preact';
import { GridSnap } from '../components/kinetic/GridSnap.tsx';
import { browserStorage } from './library-preferences.ts';
import { readGridStep, saveGridStep } from './grid-snap.ts';
import { readMechanicalSnap, saveMechanicalSnap } from './mechanical-snap-preferences.ts';
import { el } from './dom.ts';
import type { EditorState } from './state.ts';
import { updatePreciseEdit } from './precise-edit.ts';

export function bindGridSnap(s: EditorState) {
  s.gridStep = readGridStep(browserStorage());
  s.mechanicalSnap = readMechanicalSnap(browserStorage());
  const mount = el('grid-snap-panel');
  const update = () =>
    render(
      h(GridSnap, {
        step: s.gridStep,
        mechanical: s.mechanicalSnap,
        onMechanicalChange: (enabled) => {
          s.mechanicalSnap = enabled;
          saveMechanicalSnap(enabled, browserStorage());
          s.invalidate();
          update();
        },
        onChange: (step) => {
          s.gridStep = step;
          saveGridStep(step, browserStorage());
          if (s.design.space === 'spatial') updatePreciseEdit(s);
          s.invalidate();
          update();
        },
      }),
      mount,
    );
  update();
}
