import { motor, structure, type PartSpec } from './machine-materials.ts';

import { CONTACT_SWITCHES } from './machine-contact-switch-catalog.ts';
import { TIMING_PARTS } from './machine-timing-catalog.ts';
import { STATEFUL_PARTS } from './machine-stateful-catalog.ts';

export const CIRCUIT_PARTS = {
  ...CONTACT_SWITCHES,
  ...TIMING_PARTS,
  ...STATEFUL_PARTS,
  sensor: {
    ...structure('Optical sensor', 90, 18, '#ebcf78'),
    signal: 'sensor',
    category: 'Power',
    detail: 'Latches on when a moving object crosses its beam.',
  } as PartSpec,
  contactSensor: {
    ...structure('Momentary contact sensor', 90, 18, '#e5a85f'),
    signal: 'sensor',
    sensorMode: 'momentary',
    category: 'Power',
    detail: 'Sends a signal only while at least one moving object overlaps its sensing area.',
  } as PartSpec,
  timer: {
    ...structure('Delay relay · 0.35 s', 44, 44, '#b1a2f5'),
    signal: 'timer',
    category: 'Power',
    detail: 'Passes an incoming electrical signal after 0.35 seconds.',
  } as PartSpec,
  switchedFan: {
    ...structure('Switched blower', 46, 78, '#8cddce'),
    field: 'fan',
    signal: 'actuator',
    category: 'Power',
    detail: 'Blows only after receiving a signal.',
  } as PartSpec,
  switchedMagnet: {
    ...structure('Switched magnet', 54, 54, '#e47b85'),
    field: 'magnet',
    signal: 'actuator',
    category: 'Power',
    detail: 'Attracts iron and steel only when powered.',
  } as PartSpec,
  switchedBelt: {
    ...structure('Switched conveyor', 190, 24, '#78c9e0', 1.1),
    belt: 4,
    signal: 'actuator',
    category: 'Power',
    detail: 'Starts moving when a signal arrives.',
  } as PartSpec,
  switchedHamster: {
    ...motor('Triggered hamster wheel', 94, 94, '#d4ac79', -3.2),
    signal: 'actuator',
    detail: 'The hamster runs while its input is high and stops immediately when low.',
  } as PartSpec,
  switchedWheel: {
    ...motor('Switched motor wheel', 76, 76, '#81a8f5', -2.4),
    signal: 'actuator',
    detail: 'Starts turning when a signal arrives.',
  } as PartSpec,
  andGate: {
    ...structure('AND gate', 60, 40, '#e5bf80'),
    signal: 'and',
    category: 'Power',
    detail: 'Requires signals from two different inputs before activating.',
  } as PartSpec,
  orGate: {
    ...structure('OR gate', 60, 40, '#a9c4f7'),
    signal: 'or',
    category: 'Power',
    detail: 'Activates when either of up to two inputs sends a signal.',
  } as PartSpec,
  xorGate: {
    ...structure('XOR gate', 60, 40, '#a5d9b5'),
    signal: 'xor',
    category: 'Power',
    detail: 'Requires two connected inputs; active only when exactly one is high.',
  } as PartSpec,
  nandGate: {
    ...structure('NAND gate', 60, 40, '#e1a9c8'),
    signal: 'nand',
    category: 'Power',
    detail: 'Requires two connected inputs; active unless both are high.',
  } as PartSpec,
  norGate: {
    ...structure('NOR gate', 60, 40, '#9ebde5'),
    signal: 'nor',
    category: 'Power',
    detail: 'Requires two connected inputs; active only when both are low.',
  } as PartSpec,
  notGate: {
    ...structure('NOT gate', 60, 40, '#ef9dba'),
    signal: 'not',
    category: 'Power',
    detail: 'Inverts a connected input: on until the input turns on, then off.',
  } as PartSpec,
} as const;
