import type { TiltShiftSession } from '../editor/tilt-shift-port';
import { paintTiltShift, type TiltShiftSettings } from '../engine/tilt-shift';

/** Yield for the busy state before rendering and applying the full-resolution correction. */
export async function applyTiltShift(session: TiltShiftSession, settings: TiltShiftSettings) {
  await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
  const canvas = document.createElement('canvas');
  paintTiltShift(canvas, session.source, session.source, settings, () => document.createElement('canvas'));
  await session.apply(canvas);
}
