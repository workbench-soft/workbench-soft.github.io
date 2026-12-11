import { describe, expect, it } from 'vitest';
import { PARTS, type Kind } from '../shared/machine.ts';
import { KINETIC_LANGS } from './i18n/lang.ts';
import { partDetail, partName } from './part-name.ts';
import { partText } from './part-text-copy.ts';

/**
 * Kinds whose name and description still wait for their translation batch.
 * This list only shrinks: a new part ships its text in all 9 languages.
 */
const PENDING = new Set(
  `
  grip ice shortBeam longBeam wall ropeAnchor peg post trampoline cushion hamster reverseWheel fastWheel
  slowWheel reverseArm longArm spinner conveyor reverseBelt magnet fan lever seesaw steelMagnet ironMagnet
  narrowFan wideFan precisionJet gentleFan mixedMetalRepeller switchedSteelMagnet switchedNarrowFan
  steelRepeller ironRepeller switchedSteelRepeller switchedIronRepeller balloon airCompressor
  strongCompressor airValve pneumaticPiston pneumaticLift manualButton offsetLever reverseOffsetLever
  limitedHinge rigidMount rigidLift rackRail slideCarriage linearPusher liftingCarriage reversibleWinch
  lightWinch heavyWinch liftingBlock softSpring stiffSpring dampedSpring pressureSwitch limitSwitch
  adjustableTimer manualSwitch relay timerFast timerSecond timerLong setResetLatch tickRegister clock
  edgeDetector pulseGenerator toggleLatch counterThree debounce sensor contactSensor timer switchedFan
  switchedMagnet switchedBelt switchedHamster switchedWheel andGate orGate xorGate nandGate norGate notGate
  gearTorqueLight gearTorqueHeavy pulleyTorqueLight pulleyTorqueHeavy lightFrictionClutch heavyFrictionClutch
  beltClutch gearDrive gearSmall gearLarge pulleyDrive pulleySmall pulleyLarge gearPinion gearGiant
  pulleyCompact pulleyGiant switchedGear switchedPulley flywheel ratchetPulley woodBall hardwoodCube
  extendedRail thinGuide rubberBrake feltBrake releaseLatch brassCylinder rubberCylinder steelRing woodRing
  offsetWeightLeft offsetWeightRight smallBrassBall largeWoodBall shallowChute deepChute wideChute longChute
  marbleFunnel ballFunnel crateFunnel wideFunnel marbleTunnel ballTunnel crateTunnel longTunnel lowCorner
  tallCorner wideCorner oneWayShelf metalPlate coatedTrack softStop steelBrake longBrake springBumper
  dampedBumper compactSeesaw shallowSeesaw compactSwingDoor wideSwingDoor reverseSwingDoor narrowSwingDoor
  lightCounterLever heavyCounterLever reverseCounterLever shortPendulum longPendulum heavyPendulum miniDomino
  narrowDomino broadDomino lowDomino gripDomino leadDomino impactPanel rockerSwitch cyclingPusher cyclingLift
  camDrive camFollower compactConveyor ratioLift tripleLift shortSlackAnchor longSlackAnchor launchSpring
  retractSpring marbleBasket paddedBasket wideBasket marbleSizer squareSizer lightScale heavyScale finishBell
  finishGong finishSensor finishCounter finishFlag squeakPad toyRoadster toyHauler toyReverseCart
  sprintWindup touringWindup cargoWindup baitMouse scoutMouse toyCheese springJumper cargoJumper
  slackLiftingBlock slackRatioLift springCatapult longCatapult chainBead heavyChainLink`.split(/\s+/),
);
PENDING.delete('');

const kinds = Object.keys(PARTS) as Kind[];
const others = KINETIC_LANGS.filter((lang) => lang !== 'en');

describe('part names and descriptions', () => {
  it('gives every part a name and a description in every language', () => {
    const missing = kinds.flatMap((kind) =>
      PENDING.has(kind)
        ? []
        : others.flatMap((lang) =>
            partName(kind, lang).trim() && partDetail(kind, lang)?.trim() ? [] : [`${kind} ${lang}`],
          ),
    );
    expect(missing).toEqual([]);
  });

  it('names Russian parts in Cyrillic, so English left behind shows', () => {
    const english = kinds.filter((kind) => !PENDING.has(kind) && partName(kind, 'ru') === PARTS[kind].name);
    expect(english).toEqual([]);
  });

  it('keeps the pending list to real kinds still without text', () => {
    const stale = [...PENDING].filter((kind) => !(kind in PARTS) || partText(kind as Kind, 'ru'));
    expect(stale, 'Remove these from PENDING').toEqual([]);
  });

  it('reads English from the shared catalogue', () => {
    expect(partName('ball', 'en')).toBe(PARTS.ball.name);
    expect(partName('ball', 'de')).toBe('Messingkugel');
    expect(partDetail('crate', 'fr')).toContain('bois');
  });
});
