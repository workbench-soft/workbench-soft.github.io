import { describe, expect, it } from 'vitest';
import { AUTHORED, authoredId } from './machine-authored.ts';
import { applyEdit } from './machine-commands.ts';
import { contacted } from './machine-contacts.ts';
import { levelBlueprint, reached } from './machine-levels.ts';
import { part, type ReferenceWire } from './machine-puzzle-builder.ts';
import { bodies, type Part } from './machine.ts';
import { step } from './machine-physics.ts';

function attempt(title: string, parts: Part[], wires: ReferenceWire[]) {
  const id = authoredId(AUTHORED.findIndex(({ level }) => level.title === title));
  const design = levelBlueprint(id);
  for (const placed of parts) expect(applyEdit(design, id, { t: 'put', part: placed })).toBe(true);
  for (const [from, to] of wires) expect(applyEdit(design, id, { t: 'link', from, to })).toBe(true);
  const live = bodies(design);
  let spun = false;
  for (let tick = 0; tick < 900; tick++) {
    step(live, design.links);
    const wheel = live.find((body) => body.id === 'challenge-wheel');
    spun ||= Math.abs(wheel?.spin ?? 0) > 0.5;
    if (reached(id, live, (target, kind) => contacted(live, target, kind))) return { won: true, spun };
  }
  return { won: false, spun };
}
// A rejected shortcut still powers the wheel, so only the causal goal evidence rejects it.
const bypass = { won: false, spun: true };

describe('W04 family training and combined missions', () => {
  it('requires the steel magnet before the limit switch counts', () => {
    const trip = part('solution-trip', 'limitSwitch', 400, 205);
    expect(attempt('Magnetic trip switch', [trip], [['solution-trip', 'challenge-wheel']])).toEqual(bypass);
  });

  it('requires the repeller before the pressure plate counts', () => {
    const plate = part('solution-trip', 'pressureSwitch', 420, 240);
    expect(attempt('Repelled weight plate', [plate], [['solution-trip', 'challenge-wheel']])).toEqual(bypass);
  });

  it('rejects the blown switch when it bypasses the delay', () => {
    const parts = [
      part('solution-field', 'narrowFan', 310, 130),
      part('solution-trip', 'limitSwitch', 520, 175),
      part('solution-delay', 'timerFast', 420, 60),
    ];
    const wires: ReferenceWire[] = [
      ['solution-trip', 'challenge-wheel'],
      ['solution-trip', 'solution-delay'],
    ];
    expect(attempt('Blown delay switch', parts, wires)).toEqual(bypass);
  });

  it('requires the placed clock for the clock lesson', () => {
    expect(attempt('Clock-driven wheel', [], []).won).toBe(false);
    const clock = part('solution-clock', 'clock', 300, 100);
    expect(attempt('Clock-driven wheel', [clock], [['solution-clock', 'challenge-wheel']]).won).toBe(true);
  });

  it('requires the compressor hose for the high-pressure lesson', () => {
    const compressor = part('solution-compressor', 'strongCompressor', 160, 170);
    expect(attempt('High-pressure supply', [compressor], []).won).toBe(false);
    expect(attempt('High-pressure supply', [compressor], [['solution-compressor', 'challenge-cylinder']]).won).toBe(
      true,
    );
  });
});
