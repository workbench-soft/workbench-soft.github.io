import { describe, expect, it } from 'vitest';
import { selectAuthorizedRecord } from '../../scripts/paint-browser-authenticated-records.mjs';

const controls = { mode: 'shared', role: 'editor', documentVersion: 2, epoch: 3, canReconnect: false };
const connected = { connection: 'connected', error: null };
const record = (id: string, epoch: number, rejected?: string) => ({
  id,
  epoch,
  documentVersion: 2,
  active: true,
  rejected,
});

describe('authenticated browser cache selection', () => {
  it('uses the live epoch rather than older active recovery flags left by hard reload', () => {
    const current = record('current', 3);
    expect(
      selectAuthorizedRecord(
        [record('first', 1, 'commit'), record('second', 2, 'commit'), current],
        controls,
        connected,
      ),
    ).toBe(current);
  });

  it('does not select a rejected old grant for an authorized live session at the same epoch', () => {
    const current = record('current', 3);
    expect(selectAuthorizedRecord([record('old-grant', 3, 'access'), current], controls, connected)).toBe(current);
  });

  it('can identify one read-only recovery record without requiring a live active flag', () => {
    const recovery = { ...record('recovery', 3, 'commit'), active: false };
    expect(
      selectAuthorizedRecord(
        [record('new-grant', 3), recovery],
        { ...controls, role: 'viewer' },
        {
          connection: 'offline',
          error: 'commit',
        },
      ),
    ).toBe(recovery);
  });

  it('reports ambiguous or local selection instead of returning an arbitrary cached project', () => {
    expect(() => selectAuthorizedRecord([record('a', 3), record('b', 3)], controls, connected)).toThrow('ambiguous');
    expect(() => selectAuthorizedRecord([record('a', 3)], { mode: 'local' }, connected)).toThrow('No live shared');
  });
});
