import type { Page } from 'playwright';

export const traceProbe = (page: Page) =>
  page.evaluateHandle(() => {
    const prototype = CanvasRenderingContext2D.prototype;
    const transform = prototype.setTransform,
      save = prototype.save,
      restore = prototype.restore;
    const raf = window.requestAnimationFrame;
    const active = new WeakMap<CanvasRenderingContext2D, { start: number; depth: number }>();
    let draws: number[] = [],
      frames = 0,
      clockChanges = 0,
      partChanges = 0,
      seeks: number[] = [];
    let lastFrameAt = performance.now();
    const clock = document.getElementById('replay-clock')!,
      part = document.getElementById('replay-part-state')!;
    let previousClock = clock.textContent,
      previousPart = part.textContent;
    prototype.setTransform = function (...args: unknown[]) {
      if (this.canvas.id === 'replay-canvas') active.set(this, { start: performance.now(), depth: 0 });
      Reflect.apply(transform, this, args);
    };
    prototype.save = function () {
      const draw = active.get(this);
      if (draw) draw.depth++;
      save.call(this);
    };
    prototype.restore = function () {
      restore.call(this);
      const draw = active.get(this);
      if (draw && --draw.depth === 0) {
        draws.push(performance.now() - draw.start);
        active.delete(this);
      }
    };
    window.requestAnimationFrame = (callback) =>
      raf.call(window, (at) => {
        frames++;
        lastFrameAt = performance.now();
        callback(at);
      });
    const observer = new MutationObserver(() => {
      if (clock.textContent !== previousClock) clockChanges++;
      if (part.textContent !== previousPart) partChanges++;
      previousClock = clock.textContent;
      previousPart = part.textContent;
    });
    for (const node of [clock, part]) observer.observe(node, { subtree: true, childList: true, characterData: true });
    return {
      idleFor: () => performance.now() - lastFrameAt,
      reset() {
        draws = [];
        frames = clockChanges = partChanges = 0;
        previousClock = clock.textContent;
        previousPart = part.textContent;
      },
      read: () => ({ draws: [...draws], frames, clockChanges, partChanges, seeks: [...seeks] }),
      armSeek() {
        document.getElementById('replay-timeline')!.addEventListener(
          'input',
          () => {
            const start = performance.now();
            raf.call(window, () => raf.call(window, () => seeks.push(performance.now() - start)));
          },
          { once: true, capture: true },
        );
      },
      dispose() {
        observer.disconnect();
        prototype.setTransform = transform;
        prototype.save = save;
        prototype.restore = restore;
        window.requestAnimationFrame = raf;
      },
    };
  });
