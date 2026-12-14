import { workbenchControlsCopy } from '../components/kinetic/workbench-controls-copy.ts';

export function soundtrackControls(anchor: HTMLElement) {
  const { music, soundtrack } = workbenchControlsCopy();
  const controls = document.createElement('div');
  controls.className = 'soundtrack-control';
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.textContent = '♪';
  toggle.setAttribute('aria-label', soundtrack);
  toggle.title = soundtrack;
  const volume = document.createElement('input');
  volume.type = 'range';
  volume.min = '0';
  volume.max = '100';
  volume.step = '5';
  volume.setAttribute('aria-label', music);
  controls.append(toggle, volume);
  anchor.prepend(controls);
  return { toggle, volume };
}
