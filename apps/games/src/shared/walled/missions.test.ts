import { describe, expect, it } from 'vitest';
import { AUTHORED, authoredId } from '../machine-authored.ts';
import { applyEdit } from '../machine-commands.ts';
import { levelBlueprint, locked } from '../machine-levels.ts';
import type { Part } from '../machine.ts';
import type { CuratedMission } from '../machine-curated-types.ts';
import { verifyReference } from '../machine-reference-verification.ts';
import { resolveTerrain } from '../machine-terrain-resolve.ts';
import { KICKER_SEAT } from './missions-b.ts';
import { WALLED_MISSIONS } from './missions.ts';
import { W18_LATE_MISSIONS } from '../machine-authored-w18.ts';

const idOf = (mission: CuratedMission) => authoredId(AUTHORED.findIndex(({ level }) => level === mission.level));
const withSolution = (mission: CuratedMission, solution: Part[]) => ({ ...structuredClone(mission), solution });

// 'refused' means the server rejected the placement before the run.
async function outcome(mission: CuratedMission, solution: Part[]) {
  try {
    return (await verifyReference(idOf(mission), withSolution(mission, solution))).won ? 'won' : 'lost';
  } catch {
    return 'refused';
  }
}

describe('W17 CH04 Tunnels & Niches', () => {
  it('keeps the twelve published chapter 11 IDs, with later W18 families after them', () => {
    const ids = WALLED_MISSIONS.map(idOf);
    expect(ids).toHaveLength(12);
    // Published as -329 to -340; W18_LATE_MISSIONS append after them.
    expect(ids).toEqual(WALLED_MISSIONS.map((_, index) => -329 - index));
    const late = AUTHORED.indexOf(W18_LATE_MISSIONS[0]);
    expect(AUTHORED.slice(late, late + W18_LATE_MISSIONS.length)).toEqual(W18_LATE_MISSIONS);
    expect(late).toBe(AUTHORED.indexOf(WALLED_MISSIONS[11]) + 1);
    expect(WALLED_MISSIONS.every((mission) => mission.metadata.chapter === 11)).toBe(true);
  });

  describe.each(WALLED_MISSIONS.map((mission) => [mission.level.title, mission] as const))('%s', (_title, mission) => {
    const players = mission.solution.filter((part) => !locked(part.id));
    const goal = mission.level.goals[0];
    // Each player part missing, when another player part is still left to place.
    const short = players.length > 1 ? players.map((part) => mission.solution.filter((item) => item !== part)) : [];
    const onSink = players.map((part) =>
      mission.solution.map((item) => (item === part ? { ...part, x: goal.x, y: goal.y - 30 } : item)),
    );

    it('wins with the reference and loses with an empty board', async () => {
      expect(await outcome(mission, mission.solution)).toBe('won');
      expect(await outcome(mission, [])).not.toBe('won');
    });

    // A mission whose parts are all locked has no variant to drop: skipped, not passed.
    it.runIf(short.length + onSink.length > 0)(
      'loses with any player part missing or dropped on the sink',
      async () => {
        for (const solution of [...short, ...onSink]) expect(await outcome(mission, solution)).not.toBe('won');
      },
    );
  });

  it('refuses a part placed in a pipe wall', () => {
    const mission = WALLED_MISSIONS[0];
    const design = levelBlueprint(idOf(mission));
    const wall = resolveTerrain(mission.level).terrain.find((piece) => piece.id.startsWith('pipe'))!;
    const part: Part = { id: 'p1', kind: 'ramp', x: wall.x, y: wall.y, a: 0 };
    expect(applyEdit(design, idOf(mission), { t: 'put', part })).toBe(false);
  });

  it('seats the kicker at the compiled niche pose', () => {
    const socket = resolveTerrain(WALLED_MISSIONS[4].level).sockets[0];
    expect({ x: Math.round(socket.x), y: Math.round(socket.y), a: socket.a }).toEqual(KICKER_SEAT);
  });

  it('fails gate order when a low roll skips gate 1', async () => {
    const gates = WALLED_MISSIONS[11];
    expect(await outcome(gates, [{ ...gates.solution[0], x: 420, y: 480, a: 0.2 }])).toBe('lost');
  });

  it('refuses turning the tilt ramp past its range', async () => {
    const tilt = WALLED_MISSIONS[9];
    expect(await outcome(tilt, [{ ...tilt.solution[0], a: 0.6 }])).toBe('refused');
  });
});
