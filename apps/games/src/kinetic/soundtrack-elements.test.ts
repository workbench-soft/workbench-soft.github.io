// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { soundtrackControls } from './soundtrack-elements.ts';
import { workbenchControlsCopy } from '../components/kinetic/workbench-controls-copy.ts';

const anchor = () => document.querySelector('main')!;
const existing = () => document.getElementById('existing')!;
const trigger = () => document.querySelector<HTMLButtonElement>('button[aria-expanded]')!;
const panel = () => document.querySelector<HTMLDivElement>('.soundtrack-panel')!;
const copy = workbenchControlsCopy();
const muted = vi.fn<() => void>();
let controls: ReturnType<typeof soundtrackControls>;
let lifetime: AbortController;

beforeEach(() => {
  muted.mockClear();
  document.body.innerHTML = '<main><span id="existing">Score</span></main>';
  lifetime = new AbortController();
  controls = soundtrackControls(anchor(), lifetime.signal);
  controls.toggle.addEventListener('click', muted);
  controls.volume.value = '35';
});
afterEach(() => {
  lifetime.abort();
  document.body.replaceChildren();
});

describe('Soundtrack controls before a tap', () => {
  beforeEach(() => {
    existing().textContent = 'Score 0';
  });

  it('keeps both music actions inside the closed disclosure', () => {
    expect(anchor().firstElementChild?.className).toBe('soundtrack-control');
    expect(anchor().lastElementChild).toBe(existing());
    expect(trigger().getAttribute('aria-label')).toBe(copy.music);
    expect(trigger().getAttribute('aria-expanded')).toBe('false');
    expect(trigger().getAttribute('aria-controls')).toBe(panel().id);
    expect(panel().hidden).toBe(true);
    expect(panel().contains(controls.toggle)).toBe(true);
    expect(panel().contains(controls.volume)).toBe(true);
  });

  it('names the sound button and the volume slider', () => {
    const { toggle, volume } = controls;
    expect(toggle.getAttribute('aria-label')).toBe(copy.soundtrack);
    expect(volume.type).toBe('range');
    expect(volume.getAttribute('aria-orientation')).toBe('vertical');
    expect([volume.min, volume.max, volume.step]).toEqual(['0', '100', '5']);
    expect(volume.getAttribute('aria-label')).toBe(copy.music);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Soundtrack controls after a tap on the note', () => {
  beforeEach(() => {
    trigger().click();
  });

  it('opens the panel without muting or moving the volume', () => {
    expect(panel().hidden).toBe(false);
    expect(trigger().getAttribute('aria-expanded')).toBe('true');
    expect(muted).not.toHaveBeenCalled();
    expect(controls.volume.value).toBe('35');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Soundtrack controls after the sound button', () => {
  beforeEach(() => {
    trigger().click();
    controls.toggle.click();
  });

  it('mutes and keeps the panel open', () => {
    expect(muted).toHaveBeenCalledTimes(1);
    expect(panel().hidden).toBe(false);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
