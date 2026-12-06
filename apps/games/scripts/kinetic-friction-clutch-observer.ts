import assert from 'node:assert/strict';
import type { Page, WebSocket } from 'playwright';
import type { Blueprint } from '../src/shared/machine.ts';
import { until } from './kinetic-smoke-helpers.ts';

type Pose = [string, number, number, number] | { id: string; a: number };
type Message = { t: string; live?: Pose[]; design?: Blueprint; phase?: string; signals?: string[] };
export type RotorSample = { sequence: number; angles: Map<string, number>; signals: Set<string> };

export function watchClutch(page: Page) {
  const angles = new Map<string, number>();
  const samples: RotorSample[] = [];
  let signals = new Set<string>();
  let sequence = 0;
  let design: Blueprint | undefined;
  let phase = '';
  const observe = (socket: WebSocket) =>
    socket.on('framereceived', ({ payload }) => {
      const message = JSON.parse(String(payload)) as Message;
      if (message.t !== 'state' && message.t !== 'frame') return;
      if (message.t === 'state') {
        design = message.design;
        phase = message.phase ?? '';
        angles.clear();
      }
      if (message.signals) signals = new Set(message.signals);
      for (const pose of message.live ?? [])
        angles.set(Array.isArray(pose) ? pose[0] : pose.id, Array.isArray(pose) ? pose[3] : pose.a);
      samples.push({ sequence: ++sequence, angles: new Map(angles), signals: new Set(signals) });
      if (samples.length > 240) samples.shift();
    });
  page.on('websocket', observe);
  return {
    samples,
    get design() {
      return design;
    },
    get phase() {
      return phase;
    },
    snapshot() {
      const sample = samples.at(-1);
      assert.ok(sample, 'A real room socket supplies the rotor state');
      return sample;
    },
    stop: () => page.off('websocket', observe),
  };
}

export function angle(sample: RotorSample, id: string) {
  const value = sample.angles.get(id);
  assert.ok(typeof value === 'number' && Number.isFinite(value), 'An authoritative angle exists for ' + id);
  return value;
}

export async function clutchTravelRate(watch: ReturnType<typeof watchClutch>, drive: string, receiver: string) {
  const start = watch.snapshot();
  await until(
    () => angle(watch.snapshot(), drive) - angle(start, drive) >= 1.2,
    'The motor supplies an angular interval for measuring the receiver',
  );
  const end = watch.snapshot();
  return (angle(end, receiver) - angle(start, receiver)) / (angle(end, drive) - angle(start, drive));
}
