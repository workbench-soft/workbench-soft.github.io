// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { soundtrackControls } from './soundtrack-elements.ts';
import { workbenchControlsCopy } from '../components/kinetic/workbench-controls-copy.ts';

function mount() {
  const anchor = document.createElement('div');
  const existing = document.createElement('span');
  anchor.append(existing);
  document.body.append(anchor);
  const lifetime = new AbortController();
  const { toggle, volume } = soundtrackControls(anchor, lifetime.signal);
  const trigger = anchor.querySelector<HTMLButtonElement>('button[aria-expanded]')!;
  const panel = anchor.querySelector<HTMLDivElement>('.soundtrack-panel')!;
  return {
    anchor,
    existing,
    toggle,
    volume,
    trigger,
    panel,
    dispose: () => {
      lifetime.abort();
      anchor.remove();
    },
  };
}

describe('Soundtrack controls', () => {
  it('keeps both music actions inside the initially closed disclosure', () => {
    const { anchor, existing, toggle, volume, trigger, panel, dispose } = mount();
    try {
      const copy = workbenchControlsCopy();
      expect(anchor.firstElementChild?.className).toBe('soundtrack-control');
      expect(anchor.lastElementChild).toBe(existing);
      expect(trigger.getAttribute('aria-label')).toBe(copy.music);
      expect(trigger.getAttribute('aria-expanded')).toBe('false');
      expect(trigger.getAttribute('aria-controls')).toBe(panel.id);
      expect(panel.hidden).toBe(true);
      expect(panel.contains(toggle)).toBe(true);
      expect(panel.contains(volume)).toBe(true);
      expect(toggle.getAttribute('aria-label')).toBe(copy.soundtrack);
      expect(volume.type).toBe('range');
      expect(volume.getAttribute('aria-orientation')).toBe('vertical');
      expect([volume.min, volume.max, volume.step]).toEqual(['0', '100', '5']);
      expect(volume.getAttribute('aria-label')).toBe(copy.music);
      volume.value = '35';
      let muted = 0;
      toggle.addEventListener('click', () => muted++);
      trigger.click();
      expect(panel.hidden).toBe(false);
      expect(trigger.getAttribute('aria-expanded')).toBe('true');
      expect(muted).toBe(0);
      expect(volume.value).toBe('35');
      toggle.click();
      expect(muted).toBe(1);
      expect(panel.hidden).toBe(false);
      trigger.click();
      expect(panel.hidden).toBe(true);
      expect(volume.value).toBe('35');
    } finally {
      dispose();
    }
  });

  it('dismisses on Escape with restored focus and outside pointer interaction', () => {
    const { trigger, volume, panel, existing, dispose } = mount();
    try {
      trigger.click();
      volume.focus();
      volume.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      expect(panel.hidden).toBe(true);
      expect(document.activeElement).toBe(trigger);
      trigger.click();
      volume.dispatchEvent(new Event('pointerdown', { bubbles: true }));
      expect(panel.hidden).toBe(false);
      existing.dispatchEvent(new Event('pointerdown', { bubbles: true }));
      expect(panel.hidden).toBe(true);
      expect(trigger.getAttribute('aria-expanded')).toBe('false');
    } finally {
      dispose();
    }
  });
});
