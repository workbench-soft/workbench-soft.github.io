import { collisionProxy } from '../machine-body-contract.ts';
import type { PartSpec } from '../machine-materials.ts';
import { isStatefulSignal } from '../machine-stateful-kinds.ts';
import { fieldProfile } from '../machine-field-force.ts';
import { transmissionType, validSpacing } from '../machine-transmission-rules.ts';
import { isLogicGate } from '../machine-logic-gates.ts';
import { PLANNED, type PlannedReason } from './spatial-planned.ts';
import { PARTS, type Blueprint, type Kind, type Link } from '../machine.ts';

/** Depth of a flat part in the W08 model; a sphere is as deep as it is wide. */
export const SLAB_DEPTH = 15;
export type SpatialShape = 'ball' | 'cylinder' | 'box' | 'compound';
export type SpatialSupport = { state: 'ready' } | { state: 'planned'; reason: PlannedReason };
export type SpatialIssue = { part: string; reason: PlannedReason } | { link: string; reason: 'link' };

/** Physical joints and the shared signal graph. */
const READY_LINKS = new Set<Link['type']>([undefined, 'weld', 'rope', 'wire', 'gear', 'belt']);

// Pipes and containers are plain shapes. The other props act on what they touch.
const activeProp = ({ prop }: PartSpec) => !!prop && (prop.mode === 'pipe' ? !!prop.flow : prop.mode !== 'container');

export function spatialSupport(kind: Kind): SpatialSupport {
  const spec = PARTS[kind];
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
    if (timer && key === 'timerTicks') return false;
    if ((remote && key === 'remoteSensor') || (generator && key === 'runner')) return false;
    return spec[key] !== undefined && spec[key] !== false;
  });
  if (planned) return { state: 'planned', reason: planned[1] };
  return activeProp(spec) ? { state: 'planned', reason: 'device' } : { state: 'ready' };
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
