import { createRef, Fragment, h, render } from 'preact';
import { workbenchControlsCopy } from '../components/kinetic/workbench-controls-copy.ts';

export function soundtrackControls(anchor: HTMLElement, signal: AbortSignal) {
  const { music, soundtrack } = workbenchControlsCopy();
  const controls = document.createElement('div');
  controls.className = 'soundtrack-control';
  const trigger = createRef<HTMLButtonElement>();
  const panel = createRef<HTMLDivElement>();
  const toggle = createRef<HTMLButtonElement>();
  const volume = createRef<HTMLInputElement>();
  render(
    h(
      Fragment,
      null,
      h('button', {
        type: 'button', ref: trigger, 'aria-label': music, title: music,
        'aria-expanded': 'false', 'aria-controls': 'soundtrack-panel',
      }, '♪'),
      h('div', { id: 'soundtrack-panel', ref: panel, class: 'soundtrack-panel', hidden: true, role: 'group', 'aria-label': soundtrack },
        h('input', { type: 'range', ref: volume, min: '0', max: '100', step: '5', 'aria-label': music, 'aria-orientation': 'vertical' }),
        h('button', { type: 'button', ref: toggle, 'aria-label': soundtrack, title: soundtrack }, '♪'),
      ),
    ),
    controls,
  );
  const button = trigger.current!;
  const popup = panel.current!;
  const setOpen = (open: boolean) => {
    popup.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
  };
  button.addEventListener('click', () => setOpen(popup.hidden), { signal });
  controls.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || popup.hidden) return;
    event.stopPropagation();
    event.preventDefault();
    setOpen(false);
    button.focus();
  }, { signal });
  document.addEventListener('pointerdown', (event) => {
    if (event.target instanceof Node && !controls.contains(event.target)) setOpen(false);
  }, { signal });
  controls.addEventListener('focusout', (event) => {
    if (event.relatedTarget instanceof Node && !controls.contains(event.relatedTarget)) setOpen(false);
  }, { signal });
  anchor.prepend(controls);
  return { toggle: toggle.current!, volume: volume.current! };
}
