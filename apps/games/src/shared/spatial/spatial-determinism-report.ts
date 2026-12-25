import { animalsFixture } from './spatial-animals-fixture.ts';
import { householdFixture } from './spatial-household-fixture.ts';
import { airFixture } from './spatial-air-fixture.ts';
import { ballastFixture } from './spatial-ballast-fixture.ts';
import { pneumaticsFixture } from './spatial-pneumatics-fixture.ts';
import { toysFixture } from './spatial-toys-fixture.ts';
import { hoistsFixture } from './spatial-hoists-fixture.ts';
import { drivesFixture } from './spatial-drives-fixture.ts';
import { mechanismsFixture } from './spatial-mechanisms-fixture.ts';
import { fireFixture } from './spatial-fire-fixture.ts';
import { launchersFixture } from './spatial-launchers-fixture.ts';
import { nailsFixture } from './spatial-nails-fixture.ts';
import { drawnChuteFixture } from './spatial-drawn-fixture.ts';
import { winchesFixture } from './spatial-winches-fixture.ts';
import { poweredRotorFixture, POWERED_ROTOR_CHECKPOINTS } from './spatial-powered-rotor-fixture.ts';
import { surpriseFixture } from './spatial-surprise-fixture.ts';
import { reactionsFixture } from './spatial-reactions-fixture.ts';
import { transmissionFixture } from './spatial-transmission-fixture.ts';
import { clutchFixture } from './spatial-clutch-fixture.ts';
import { rockerFixture } from './spatial-rocker-fixture.ts';
import { generatorFixture } from './spatial-generator-fixture.ts';
import { FIXTURE_COUNT, fixtureHashes, spatialFixture } from './spatial-fixtures.ts';

/** Hashes of every golden scene, compared across Node, workerd and three browser engines. */
export function determinismReport(): Record<string, string[]> {
  return {
    ...Object.fromEntries(
      Array.from({ length: FIXTURE_COUNT }, (_, n) => [`fixture-${n}`, fixtureHashes(spatialFixture(n))]),
    ),
    'fixture-clock': fixtureHashes({
      space: 'spatial',
      parts: [
        { id: 'clock', kind: 'clock', x: 120, y: 120, z: 60, a: 0 },
        { id: 'belt', kind: 'switchedBelt', x: 400, y: 400, z: 60, a: 0 },
        { id: 'ball', kind: 'ball', x: 400, y: 365, z: 60, a: 0 },
      ],
      links: [{ id: 'power', from: 'clock', to: 'belt', type: 'wire', length: 0 }],
    }),
    'fixture-conveyor': fixtureHashes({
      space: 'spatial',
      parts: [
        { id: 'belt', kind: 'conveyor', x: 400, y: 400, z: 60, a: 0, q: [0, Math.SQRT1_2, 0, Math.SQRT1_2] },
        { id: 'ball', kind: 'ball', x: 400, y: 365, z: 60, a: 0 },
      ],
      links: [],
    }),
    'fixture-powered-rotors': fixtureHashes(poweredRotorFixture, POWERED_ROTOR_CHECKPOINTS),
    'fixture-transmissions': fixtureHashes(transmissionFixture, POWERED_ROTOR_CHECKPOINTS),
    'fixture-clutches': fixtureHashes(clutchFixture('lightFrictionClutch', 'clock'), POWERED_ROTOR_CHECKPOINTS),
    'fixture-impact-panel': fixtureHashes(rockerFixture('impactPanel'), [55, 100]),
    'fixture-weighted-rocker': fixtureHashes(rockerFixture('rockerSwitch'), [55, 100]),
    'fixture-belt-generator': fixtureHashes(generatorFixture(3, 'clock'), POWERED_ROTOR_CHECKPOINTS),
    'fixture-ballast': fixtureHashes(ballastFixture, [15, 45]),
    'fixture-mechanisms': fixtureHashes(mechanismsFixture),
    'fixture-reactions': fixtureHashes(reactionsFixture),
    'fixture-winches': fixtureHashes(winchesFixture),
    'fixture-drawn-chute': fixtureHashes(drawnChuteFixture),
    'fixture-nails': fixtureHashes(nailsFixture),
    'fixture-fire': fixtureHashes(fireFixture),
    'fixture-launchers': fixtureHashes(launchersFixture),
    'fixture-air': fixtureHashes(airFixture),
    'fixture-surprise': fixtureHashes(surpriseFixture),
    'fixture-animals': fixtureHashes(animalsFixture),
    'fixture-household': fixtureHashes(householdFixture),
    'fixture-pneumatics': fixtureHashes(pneumaticsFixture),
    'fixture-drives': fixtureHashes(drivesFixture),
    'fixture-hoists': fixtureHashes(hoistsFixture),
    'fixture-toys': fixtureHashes(toysFixture),
  };
}
