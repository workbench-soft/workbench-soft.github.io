import { describe, expect, it } from 'vitest';
import { liveRunAllowed } from './kinetic-live-guard.ts';

describe('liveRunAllowed', () => {
  it('blocks production outside GitHub Actions', () => {
    expect(liveRunAllowed('https://games.workbench-soft.com', {})).toBe(false);
  });
  it('allows production in GitHub Actions', () => {
    expect(liveRunAllowed('https://games.workbench-soft.com/', { GITHUB_ACTIONS: 'true' })).toBe(true);
  });
  it('allows the local Worker anywhere', () => {
    expect(liveRunAllowed('http://127.0.0.1:8787', {})).toBe(true);
  });
});
