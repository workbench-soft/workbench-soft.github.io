import { collisionProxy } from '../machine-body-contract.ts';
import type { PartSpec } from '../machine-materials.ts';
import { isStatefulSignal } from '../machine-stateful-kinds.ts';
import { fieldProfile } from '../machine-field-force.ts';
import { transmissionType, validSpacing } from '../machine-transmission-rules.ts';
import { isLogicGate } from '../machine-logic-gates.ts';
import { PARTS, type Blueprint, type Kind, type Link } from '../machine.ts';

/** Depth of a flat part in the W08 model; a sphere is as deep as it is wide. */
export const SLAB_DEPTH = 15;
export type SpatialShape = 'ball' | 'cylinder' | 'box' | 'compound';
/** Why a kind has no spatial physics yet; the editor shows the reason beside the hidden card. */
export type PlannedReason = 'surface' | 'fluid' | 'winch' | 'drive' | 'signal' | 'device';
export type SpatialSupport = { state: 'ready' } | { state: 'planned'; reason: PlannedReason };
export type SpatialIssue = { part: string; reason: PlannedReason } | { link: string; reason: 'link' };

// Each key names a planar mechanism the spatial world doesn't simulate yet.
const PLANNED: readonly (readonly [keyof PartSpec, PlannedReason])[] = [
  ['buoyancy', 'fluid'],
  ['pneumatic', 'fluid'],
  ['winch', 'winch'],
  ['hoistRatio', 'winch'],
  ['ropeSlack', 'winch'],
  ['rack', 'drive'],
  ['ratchet', 'drive'],
  ['releaseLatch', 'drive'],
  ['catapult', 'drive'],
  ['reciprocating', 'drive'],
  ['chainLink', 'drive'],
  ['massOffsetX', 'drive'],
  ['signal', 'signal'],
  ['sensorMode', 'signal'],
  ['remoteSensor', 'signal'],
  ['timerTicks', 'signal'],
  ['countTarget', 'signal'],
  ['toy', 'device'],
  ['runner', 'device'],
  ['compliant', 'device'],
];
/** Physical joints and the shared signal graph. */
const READY_LINKS = new Set<Link['type']>([undefined, 'weld', 'rope', 'wire', 'gear', 'belt']);

export function spatialSupport(kind: Kind): SpatialSupport {
  const spec = PARTS[kind];
  const rocker = spec.rockAngle !== undefined;
  const contact = spec.signal === 'sensor' && !!spec.sensorMode && !spec.remoteSensor;
  const circuit =
    isLogicGate(spec.signal) ||
    isStatefulSignal(spec.signal) ||
    spec.signal === 'manual' ||
    spec.signal === 'setReset' ||
    spec.signal === 'button' ||
    spec.signal === 'register';
  const actuator =
    kind === 'switchedBelt' ||
    kind === 'switchedGear' ||
    kind === 'switchedPulley' ||
    spec.clutch ||
    spec.light?.mode === 'laser' ||
    (spec.signal === 'actuator' &&
      (fieldProfile(kind) !== undefined || (spec.motor !== undefined && !spec.transmission)));
  const timer = spec.signal === 'timer';
  const generator = spec.runner?.mode === 'generator';
  const remote = spec.light?.mode === 'sensor' || generator;
  const supportedSignal = kind === 'sensor' || contact || circuit || actuator || timer || remote;
  const planned = PLANNED.find(([key]) => {
    if (supportedSignal && (key === 'signal' || key === 'sensorMode')) return false;
    if (rocker && key === 'massOffsetX') return false;
    if (timer && key === 'timerTicks') return false;
    if ((remote && key === 'remoteSensor') || (generator && key === 'runner')) return false;
    return spec[key] !== undefined && spec[key] !== false;
  });
  return planned ? { state: 'planned', reason: planned[1] } : { state: 'ready' };
}

export function spatialShape(spec: PartSpec): SpatialShape {
  if (spec.sphere) return 'ball';
  const proxy = collisionProxy(spec);
  if (proxy.shape === 'circle') return 'cylinder';
  return proxy.shape;
}

export const spatialDepth = (spec: PartSpec) => (spec.sphere ? spec.w : SLAB_DEPTH);

/** The first part or link of a design that the spatial world can't simulate yet, in ID order. */
export function spatialDesignIssue(design: Blueprint): SpatialIssue | undefined {
  for (const part of design.parts.toSorted((a, b) => (a.id < b.id ? -1 : 1))) {
    const support = spatialSupport(part.kind);
    if (support.state === 'planned') return { part: part.id, reason: support.reason };
  }
  const parts = new Map(design.parts.map((part) => [part.id, part]));
  const link = design.links.find((item) => {
    if (!READY_LINKS.has(item.type)) return true;
    if (item.type !== 'gear' && item.type !== 'belt') return false;
    const a = parts.get(item.from);
    const b = parts.get(item.to);
    return !a || !b || transmissionType(a, b) !== item.type || !validSpacing(a, b, 'spatial');
  });
  return link && { link: link.id, reason: 'link' };
}
