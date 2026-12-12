import { describe, expect, it } from 'vitest';
import { AUTHORED, authoredId } from '../../shared/machine-authored.ts';
import { getLevel, levelBlueprint } from '../../shared/machine-levels.ts';
import { resolveTerrain } from '../../shared/machine-terrain-resolve.ts';
import { WALLED3D_MISSIONS } from '../../shared/walled3d/missions.ts';
import { placementState, setPlacementAngle } from '../placement-test-support.ts';
import { armPlacement } from '../placement-draft.ts';
import { rememberSaveStatus } from '../save-status-state.ts';
import { activeGhost, createGhost } from './ghost.ts';
import { spatialPlacementCandidate } from './placement-candidate.ts';
import { spatialSession } from './session.ts';
import { IDENTITY } from './types.ts';

describe('Spatial placement preview parity', () => {
  it('renders the actual seated pose of the published W17 ceiling niche', () => {
    const puzzle = WALLED3D_MISSIONS[1];
    const s = placementState();
    s.level = authoredId(AUTHORED.indexOf(puzzle));
    s.design = levelBlueprint(s.level);
    const socket = resolveTerrain(getLevel(s.level)!).sockets[0]!;
    armPlacement(s, puzzle.solution[0]!.kind);
    const center = [socket.x + 8, socket.y, socket.z ?? 0] as const;
    const ghost = createGhost(s, center, IDENTITY)!;
    const candidate = spatialPlacementCandidate(s, center, IDENTITY);
    expect(candidate.reason).toBe('');
    expect(candidate.refusal).toBeNull();
    expect(ghost.center).toEqual(center);
    expect(ghost.solid).toEqual(candidate.solid);
    expect(ghost.solid.center).toEqual([socket.x, socket.y, socket.z ?? 0]);
    expect(ghost.solid.q).toEqual(socket.q);
    expect(ghost.reason).toBe('');
  });

  it('updates a stationary ghost when the durable outbox becomes busy or ready', () => {
    const s = placementState();
    const session = spatialSession(s);
    session.ghost = createGhost(s, [500, 500, 100], IDENTITY);
    expect(activeGhost(s)?.reason).toBe('');
    rememberSaveStatus(s, 'saving');
    expect(activeGhost(s)?.reason).not.toBe('');
    rememberSaveStatus(s, 'saved');
    expect(activeGhost(s)?.reason).toBe('');
  });

  it('rejects exhausted stock and invalid angles before showing an accepted ghost', () => {
    const s = placementState();
    s.level = -2;
    s.design = { parts: [], links: [] };
    expect(createGhost(s, [500, 500, 0], IDENTITY)?.reason).toContain('stock');
    armPlacement(s, 'hamster');
    setPlacementAngle(s, '-');
    expect(createGhost(s, [500, 500, 0], IDENTITY)?.reason).toContain('decimal angle');
  });

  it('keeps the three-axis landing rather than snapping the validation to a planar neighbour', () => {
    const s = placementState();
    s.gridStep = 12;
    s.mechanicalSnap = true;
    const center = [503, 505, 107] as const;
    const candidate = spatialPlacementCandidate(s, center, IDENTITY);
    expect(candidate.reason).toBe('');
    expect(candidate.refusal).toBeNull();
    expect(candidate.solid?.center).toEqual(center);
    expect(candidate.part).toMatchObject({ x: 503, y: 505, z: 107, a: 0 });
  });

  it('rechecks other parts at the displayed pose before committing', () => {
    const s = placementState();
    const session = spatialSession(s);
    session.ghost = createGhost(s, [500, 500, 0], IDENTITY);
    expect(activeGhost(s)?.refusal).toBeNull();
    s.design.parts.push({ id: 'cover', kind: 'crate', x: 500, y: 500, z: 0, a: 0 });
    expect(activeGhost(s)?.refusal).toEqual({ reason: 'part', id: 'cover' });
  });
});
