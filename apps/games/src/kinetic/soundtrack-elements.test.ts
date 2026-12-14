// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { soundtrackControls } from './soundtrack-elements.ts';
import { workbenchControlsCopy } from '../components/kinetic/workbench-controls-copy.ts';

describe('Soundtrack controls', () => {
  it('mounts native controls with localized labels and preserves their DOM contract', () => {
    const anchor = document.createElement('div');
    const existing = document.createElement('span');
    anchor.append(existing);
    const { toggle, volume } = soundtrackControls(anchor);
    const copy = workbenchControlsCopy();
    expect(anchor.firstElementChild?.className).toBe('soundtrack-control');
    expect(anchor.lastElementChild).toBe(existing);
    expect(toggle.parentElement).toBe(anchor.firstElementChild);
    expect(toggle.type).toBe('button');
    expect(toggle.getAttribute('aria-label')).toBe(copy.soundtrack);
    expect(toggle.title).toBe(copy.soundtrack);
    expect(toggle.textContent).toBe('♪');
    expect(volume.type).toBe('range');
    expect([volume.min, volume.max, volume.step]).toEqual(['0', '100', '5']);
    expect(volume.getAttribute('aria-label')).toBe(copy.music);
  });
});
