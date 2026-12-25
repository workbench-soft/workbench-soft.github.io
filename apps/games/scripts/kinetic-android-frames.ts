// oxlint-disable unicorn/consistent-function-scoping -- each function is sent to the page as text, so its helpers must be inside.
import { dragResponse } from './kinetic-android-speed.ts';
import type { IphonePage } from './kinetic-ios-page.ts';

const COUNT = 240;

/** Put 240 balls and platforms into the open local project, in rows that fall on each other. */
async function fillProject(count: number) {
  const id = new URL(location.href).searchParams.get('draft')!;
  const done = <T>(request: IDBRequest<T>) =>
    new Promise<T>((resolve, reject) => {
      request.addEventListener('success', () => resolve(request.result));
      request.addEventListener('error', () => reject(request.error));
    });
  const db = await done(indexedDB.open('kinetic-local-drafts-v1'));
  const drafts = () => db.transaction('drafts', 'readwrite').objectStore('drafts');
  const draft = await done(drafts().get(id));
  draft.revision += 1;
  draft.backup.design.wires = [];
  draft.backup.design.parts = Array.from({ length: count }, (_, index) => {
    const row = Math.floor(index / 24);
    const part = { id: 'busy-' + index, x: 40 + (index % 24) * 38, y: 40 + row * 50, a: 0 };
    return row % 3 === 2 && index % 4 === 0 ? { ...part, kind: 'beam' } : { ...part, kind: 'ball' };
  });
  await done(drafts().put(draft));
  db.close();
  location.reload();
}

/** Time between frames for eight seconds of a run, as the person sees it. */
async function sampleFrames() {
  const gaps: number[] = [];
  await new Promise<void>((resolve) => {
    const start = performance.now();
    let last = start;
    const next = (now: number) => {
      if (now > last) gaps.push(now - last);
      last = now;
      if (now - start > 8000) resolve();
      else requestAnimationFrame(next);
    };
    requestAnimationFrame(next);
  });
  gaps.sort((a, b) => a - b);
  const at = (part: number) => Number(gaps[Math.floor((gaps.length - 1) * part)].toFixed(1));
  const fps = Math.round((1000 * gaps.length) / gaps.reduce((sum, gap) => sum + gap, 0));
  return { fps, median: at(0.5), p95: at(0.95), p99: at(0.99), worst: at(1) };
}

/** Times the run timer, which does two physics steps and the page update each time. */
function timeSteps() {
  const costs: number[] = ((globalThis as { stepCosts?: number[] }).stepCosts = []);
  const original = globalThis.setInterval;
  const timed = (work: () => void, wait?: number) =>
    original(() => {
      const start = performance.now();
      work();
      if (wait && wait < 50) costs.push(performance.now() - start);
    }, wait);
  globalThis.setInterval = timed as typeof setInterval;
}

function stepCost() {
  const costs = (globalThis as { stepCosts?: number[] }).stepCosts!.toSorted((a, b) => a - b);
  const at = (part: number) => Number(costs[Math.floor((costs.length - 1) * part)].toFixed(1));
  return { calls: costs.length, median: at(0.5), p95: at(0.95), p99: at(0.99), worst: at(1) };
}

/** Frame rate of a run with 240 parts in the free workshop. */
export async function busyRun(page: IphonePage, mode: 'workshop' | 'workshop3d') {
  await page.device.read(() => void Object.defineProperty(navigator, 'onLine', { get: () => false }));
  await page.tap(`[data-menu-mode="${mode}"]`);
  await page.until(
    'project',
    () => new URL(location.href).searchParams.has('draft') && !!document.querySelector('#play'),
  );
  await page.device.read(fillProject, COUNT);
  const label = `${COUNT} / ${COUNT}`;
  await page.until('240 parts', (want) => document.getElementById('count')?.textContent === want, label);
  await page.device.shot(mode + '-busy');
  await dragResponse(page, mode);
  const idle = await page.device.read(sampleFrames);
  await page.device.read(timeSteps);
  await page.tap('#play');
  await page.until('running', () => document.getElementById('mode')?.textContent === 'RUNNING');
  const running = await page.device.read(sampleFrames);
  const phase = await page.device.read(() => document.getElementById('mode')?.textContent);
  await page.device.shot(mode + '-running');
  console.log(
    'ANDROID frames',
    mode,
    JSON.stringify({ idle, running, phase, steps: await page.device.read(stepCost) }),
  );
  return running;
}
