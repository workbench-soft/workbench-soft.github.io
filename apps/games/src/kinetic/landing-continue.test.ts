import { describe, expect, it } from 'vitest';
import { landingContinue } from './landing-continue.ts';

const project = (room: string, lastSeen: number) => ({
  schemaVersion: 1 as const,
  room,
  rev: 1,
  level: -1,
  won: false,
  lastSeen,
});

describe('landing Continue', () => {
  it('prefers the saved draft, which is newer than every online workshop', () => {
    const projects = [project('here', 3), project('local-abc', 2), project('p-other', 1)];
    expect(landingContinue({ current: 'here', busy: true, projects, draft: 'd1' })).toEqual({
      kind: 'draft',
      id: 'd1',
    });
  });

  it('otherwise opens the last other online workshop', () => {
    const projects = [project('here', 3), project('local-abc', 2), project('p-other', 1)];
    expect(landingContinue({ current: 'local-d1', busy: true, projects: projects.slice(1), draft: 'd1' })).toEqual({
      kind: 'room',
      room: 'p-other',
      title: undefined,
    });
  });

  it('falls back to this workshop when it holds work', () => {
    expect(landingContinue({ current: 'here', busy: false, projects: [], draft: 'd1' })).toEqual({
      kind: 'draft',
      id: 'd1',
    });
    expect(landingContinue({ current: 'local-d1', busy: true, projects: [], draft: 'd1' })).toEqual({ kind: 'here' });
    expect(landingContinue({ current: 'here', busy: false, projects: [] })).toBeUndefined();
  });
});
