import { describe, expect, it } from 'vitest';
import { portProblem } from './port-authoring-problem.ts';
import { portPart, portState } from './port-authoring-test-support.ts';
import { portCandidate } from './port-authoring-candidate.ts';
import { choosePort } from './port-authoring-state.ts';

describe('actionable port rejection reasons', () => {
  it('distinguishes mismatched channels, directions and occupied named inputs', () => {
    const s = portState(
      [
        portPart('source', 'manualSwitch'),
        portPart('latch', 'setResetLatch', 200),
        portPart('peer', 'manualSwitch', 300),
      ],
      [],
      'signal-out',
      'spring',
    );
    expect(portProblem(s)).toMatch(/different connector types.*matching ports/);
    choosePort(s, 'signal-out');
    expect(portProblem(s)).toMatch(/same direction/);
    choosePort(s, 'set');
    s.design = { ...s.design, links: [portCandidate(s.design, -1, 'peer', 'latch', '', 'set')!.link] };
    expect(portProblem(s)).toMatch(/SET input is full.*Remove/);
    choosePort(s, 'reset');
    expect(portProblem(s)).toBe('');
  });

  it('explains gear spacing and the concrete cable and air distance limits', () => {
    expect(portProblem(portState([portPart('a', 'gearSmall'), portPart('b', 'gearSmall', 160)]))).toMatch(
      /Adjust the drive spacing.*43–53 px/,
    );
    expect(portProblem(portState([portPart('a', 'ropeAnchor'), portPart('b', 'ball', 700)]))).toMatch(
      /Move the load into range.*40–480/,
    );
    expect(portProblem(portState([portPart('a', 'airCompressor'), portPart('b', 'pneumaticPiston', 900)]))).toMatch(
      /AIR OUT and AIR IN.*720/,
    );
    expect(portProblem(portState([portPart('a', 'rigidMount'), portPart('b', 'ball', 800)]))).toMatch(
      /Move the load into range.*Rigid joint/,
    );
  });

  it('identifies existing pairs, mission allowance and combinational cycles', () => {
    const parts = ['a', 'b', 'c'].map((id, i) => portPart(id, 'notGate', 100 + i * 100));
    const s = portState(parts, [], 'signal-out', 'signal-in');
    const ab = portCandidate(s.design, -1, 'a', 'b')!.link;
    s.design = { ...s.design, links: [ab] };
    expect(portProblem(s)).toMatch(/already have a connection.*inspect or remove/);
    s.design = { ...s.design, links: [ab, portCandidate(s.design, -1, 'b', 'c')!.link] };
    s.firstLink = 'c';
    s.selected = 'a';
    choosePort(s, 'signal-in');
    expect(portProblem(s)).toMatch(/combinational cycle.*tick register/);
    const mission = portState(parts);
    mission.level = -2;
    expect(portProblem(mission)).toMatch(/mission allowance.*Remove/);
  });

  it('explains reserved hoist loads and ambiguous physical-side routing honestly', () => {
    const parts = [
      portPart('hoist', 'liftingBlock', 400, 100),
      portPart('load', 'ball', 352, 220),
      portPart('anchor', 'ropeAnchor', 352, 100),
    ];
    const s = portState(parts);
    s.design = { ...s.design, links: [portCandidate(s.design, -1, 'anchor', 'load')!.link] };
    expect(portProblem(s)).toMatch(/already belongs to a rope or hoist/);
    const rotated = portState(
      [portPart('h', 'liftingBlock', 400, 100, Math.PI / 2), portPart('b', 'ball', 400, 260)],
      [],
      'hoistRight',
      'rope-load',
    );
    expect(portProblem(rotated)).toMatch(/This pair uses Left hoist port.*Choose the offered ports/);
  });
});
