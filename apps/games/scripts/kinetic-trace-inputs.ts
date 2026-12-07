import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { RunSwitchEvent } from '../src/shared/machine-run-switch-events.ts';
import { selectPart } from './kinetic-panel-smoke-support.ts';
import { switchTo, until } from './kinetic-smoke-helpers.ts';
import { runState, runView } from './kinetic-run-observer.ts';
import type { TraceWatch } from './kinetic-trace-observer.ts';

const switchRevision = (watch: TraceWatch) =>
  watch.received.findLast((packet) => ['state', 'run-state'].includes(packet.value.t))?.value.switchRevision;
export async function traceInputs(host: Page, watches: TraceWatch[], partId: string) {
  await selectPart(host, partId);
  const tick = runView(watches[0]).tick,
    design = runState(watches[0]).design;
  const events: RunSwitchEvent[] = [];
  for (const on of [false, true]) {
    const revision = Number(switchRevision(watches[0]));
    const start = watches[0].sent.length;
    await switchTo(host, on);
    await until(
      () => watches.every((watch) => switchRevision(watch) === revision + 1),
      'The actual live switch transition reaches every peer',
    );
    const sent = watches[0].sent.slice(start).filter((packet) => packet.t === 'run-switch');
    assert.equal(sent.length, 1);
    assert.equal(sent[0].id, partId);
    assert.equal(sent[0].on, on);
    assert.equal(sent[0].switchRevision, revision);
    assert.equal(runView(watches[0]).tick, tick, 'A paused live input keeps the exact completed tick');
    assert.deepEqual(runState(watches[0]).design, design, 'Live switch transitions preserve the initial blueprint');
    events.push({ tick, partId, on });
  }
  return events;
}
