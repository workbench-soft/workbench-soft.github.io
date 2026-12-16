// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { updateMissionSelector } from './mission-selector-ui.ts';
import type { EditorState } from './state.ts';

vi.mock('./mission-level-text.ts', () => ({
  missionTitle: (level: number) => (level === -1 ? undefined : 'Level 1'),
}));
vi.mock('./tutorial-browser-storage.ts', () => ({ readTutorialProgress: () => undefined }));
vi.mock('./dom.ts', () => ({ el: () => document.getElementById('mission-selector')! }));

afterEach(() => render(null, document.body));

describe('Editor mission header', () => {
  it.each([-1, 0])('shows the current level %s without an in-editor mission picker', (level) => {
    document.body.innerHTML = '<div id="mission-selector"></div>';
    const state = { level, room: 'example', design: { parts: [], links: [] } } as unknown as EditorState;
    updateMissionSelector(state);
    expect(document.querySelector('#mission-selector #level')).toBeNull();
    expect(document.querySelector('#current-mission')).not.toBeNull();
    expect(document.querySelector('#mission-selector .space-badge')).not.toBeNull();
  });
});
