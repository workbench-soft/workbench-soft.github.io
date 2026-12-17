import { createRef, Fragment, h, render } from 'preact';
import { workbenchControlsCopy } from '../components/kinetic/workbench-controls-copy.ts';

export function soundtrackControls(anchor: HTMLElement, signal: AbortSignal) {
  const { music, soundtrack } = workbenchControlsCopy();
  const controls = document.createElement('div');
  controls.className = 'soundtrack-control';
  const trigger = createRef<HTMLButtonElement>();
  const toggle = createRef<HTMLButtonElement>();
  const volume = createRef<HTMLInputElement>();
  let open = false;
  const draw = () =>
    render(
      h(
        Fragment,
        null,
        h(
          'button',
          {
            type: 'button',
            ref: trigger,
            'aria-label': music,
            title: music,
            'aria-expanded': String(open),
            'aria-controls': 'soundtrack-panel',
          },
          '♪',
        ),
        h(
          'div',
          { id: 'soundtrack-panel', class: 'soundtrack-panel', hidden: !open, role: 'group', 'aria-label': soundtrack },
          h('input', {
            type: 'range',
            ref: volume,
            min: '0',
            max: '100',
            step: '5',
            'aria-label': music,
            'aria-orientation': 'vertical',
          }),
          h('button', { type: 'button', ref: toggle, 'aria-label': soundtrack, title: soundtrack }, '♪'),
        ),
      ),
      controls,
    );
  draw();
  const button = trigger.current!;
  const setOpen = (next: boolean) => {
    if (open === next) return;
    open = next;
    draw();
  };
  button.addEventListener('click', () => setOpen(!open), { signal });
  controls.addEventListener(
    'keydown',
    (event) => {
      if (event.key !== 'Escape' || !open) return;
      event.stopPropagation();
      event.preventDefault();
      setOpen(false);
      button.focus();
    },
    { signal },
  );
  document.addEventListener(
    'pointerdown',
    (event) => {
      if (event.target instanceof Node && !controls.contains(event.target)) setOpen(false);
    },
    { signal },
  );
  controls.addEventListener(
    'focusout',
    (event) => {
      if (event.relatedTarget instanceof Node && !controls.contains(event.relatedTarget)) setOpen(false);
    },
    { signal },
  );
  anchor.prepend(controls);
  return { toggle: toggle.current!, volume: volume.current! };
}
