import { describe, expect, it } from 'vitest';
import { PULSE_MEMORY } from './machine-curated-pulse-memory.ts';
import { MESSAGE_MEMORY } from './machine-curated-message-memory.ts';
import { circuitDesign, runCircuit } from './machine-curated-circuit-fixture.ts';

describe('W05 memory challenge descriptions match their required duration', () => {
  it('holds the passing visitor for sixty ticks after the sensor returns low at tick 51', () => {
    const design = circuitDesign(PULSE_MEMORY);
    expect(runCircuit(PULSE_MEMORY, design, 109).won).toBe(false);
    expect(runCircuit(PULSE_MEMORY, design, 110)).toMatchObject({ won: true, tick: 110 });
  });

  it('keeps the registered message active through the entire first quiet clock half', () => {
    const design = circuitDesign(MESSAGE_MEMORY);
    expect(runCircuit(MESSAGE_MEMORY, design, 59).won).toBe(false);
    expect(runCircuit(MESSAGE_MEMORY, design, 60)).toMatchObject({ won: true, tick: 60 });
  });
});
