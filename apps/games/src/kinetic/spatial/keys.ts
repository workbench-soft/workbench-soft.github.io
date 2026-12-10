import { STEP_DEGREES } from './rotation.ts';
import type { Axis, Vec3 } from './types.ts';

export type KeyInput = { key: string; shiftKey: boolean; altKey: boolean };
export type SpatialKey = { move: Vec3 } | { turn: Axis; degrees: number; free: boolean };

/** Arrows move on the floor, Up going away from the camera; Page Up lifts the part (y grows downward). */
const MOVES: Record<string, Vec3> = {
  ArrowLeft: [-1, 0, 0],
  ArrowRight: [1, 0, 0],
  ArrowUp: [0, 0, -1],
  ArrowDown: [0, 0, 1],
  PageUp: [0, -1, 0],
  PageDown: [0, 1, 0],
};
const TURNS: Record<string, Axis> = { r: 'x', t: 'y', y: 'z' };

/**
 * Keyboard command for a selected part in a spatial mission, or null for keys it leaves alone.
 * Alt moves by 1 unit and turns by 1° without the grid; Shift turns the other way.
 */
export function spatialKey(e: KeyInput, step: number): SpatialKey | null {
  const move = MOVES[e.key];
  if (move) {
    const by = e.altKey ? 1 : step;
    return { move: [move[0] * by, move[1] * by, move[2] * by] };
  }
  const axis = TURNS[e.key.toLowerCase()];
  if (!axis) return null;
  const degrees = (e.shiftKey ? -1 : 1) * (e.altKey ? 1 : STEP_DEGREES);
  return { turn: axis, degrees, free: e.altKey };
}
