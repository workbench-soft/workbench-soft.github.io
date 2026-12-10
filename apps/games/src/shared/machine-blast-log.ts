import type { Body } from './machine.ts';

/** One explosion of a run: where, how far and how hard, in blueprint pixels and N s. */
export type BlastRecord = Readonly<{ id: string; x: number; y: number; radius: number; impulse: number; tick: number }>;

const logs = new WeakMap<Body[], BlastRecord[]>();
export const BLAST_LOG_LIMIT = 64;

export function recordBlast(items: Body[], blast: BlastRecord) {
  const log = logs.get(items) ?? [];
  if (log.length < BLAST_LOG_LIMIT) log.push(blast);
  logs.set(items, log);
}

/**
 * Explosions so far, oldest first. Mission walls (section 15) read them to
 * break brick and wood, goals read them for `explode`, sound and camera
 * effects read the newest one.
 */
export function blastsOf(items: Body[]): readonly BlastRecord[] {
  return logs.get(items) ?? [];
}
