import { createRef, Fragment, h, render } from 'preact';
import { workbenchControlsCopy } from '../components/kinetic/workbench-controls-copy.ts';

export function soundtrackControls(anchor: HTMLElement) {
  const { music, soundtrack } = workbenchControlsCopy();
  const controls = document.createElement('div');
  controls.className = 'soundtrack-control';
  const toggle = createRef<HTMLButtonElement>();
  const volume = createRef<HTMLInputElement>();
  render(
    h(
      Fragment,
      null,
      h('button', { type: 'button', ref: toggle, 'aria-label': soundtrack, title: soundtrack }, '♪'),
      h('input', { type: 'range', ref: volume, min: '0', max: '100', step: '5', 'aria-label': music }),
    ),
    controls,
  );
  anchor.prepend(controls);
  return { toggle: toggle.current!, volume: volume.current! };
}
