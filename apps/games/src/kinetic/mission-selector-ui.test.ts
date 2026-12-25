// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { updateMissionSelector } from './mission-selector-ui.ts';
import type { EditorState } from './state.ts';

vi.mock('./mission-level-text.ts', () => ({
  missionTitle: (level: number) => (level === -1 ? undefined : 'Level 1'),
}));
vi.mock('./tutorial-browser-storage.ts', () => ({ readTutorialProgress: () => undefined }));

const page = '<main><div id="mission-selector"></div></main>';
const header = (selector: string) => document.querySelector('#mission-selector ' + selector);
const editor = (level: number) =>
  ({ level, room: 'example', design: { parts: [], links: [] } }) as unknown as EditorState;

afterEach(() => render(null, document.getElementById('mission-selector')!));

describe('Editor header of a free workshop', () => {
  beforeEach(() => {
    document.body.innerHTML = page;
    updateMissionSelector(editor(-1));
  });

  it('shows the workshop without an in-editor mission picker', () => {
    expect(header('#level')).toBeNull();
    expect(header('#current-mission')).not.toBeNull();
    expect(header('.space-badge')).not.toBeNull();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Editor header of a mission', () => {
  beforeEach(() => {
    document.body.innerHTML = page;
    updateMissionSelector(editor(0));
  });

  it('shows the current level without an in-editor mission picker', () => {
    expect(header('#level')).toBeNull();
    expect(header('#current-mission')?.textContent).toBe('Level 1');
    expect(header('.space-badge')).not.toBeNull();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
