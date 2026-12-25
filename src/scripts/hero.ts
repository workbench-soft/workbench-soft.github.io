import { startField } from './field';
import { countUp, decodeHeadline } from './hero-motion';

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
try {
  if (startField(document.querySelector<HTMLCanvasElement>('#field')!, still)) {
    document.querySelector('#renderer')!.textContent = 'WebGL2';
  }
} catch {
  // The CSS backdrop stays when the GPU refuses the shader.
}

const clock = document.querySelector('#clock')!;
const tick = () => (clock.textContent = new Date().toLocaleTimeString('en-GB'));
let clockVisible = false;
let timer: number | undefined;
function updateClock() {
  if (clockVisible && !document.hidden) {
    if (timer === undefined) {
      tick();
      timer = window.setInterval(tick, 1000);
    }
  } else if (timer !== undefined) {
    window.clearInterval(timer);
    timer = undefined;
  }
}
new IntersectionObserver(([entry]) => {
  clockVisible = entry.isIntersecting;
  updateClock();
}).observe(clock);
document.addEventListener('visibilitychange', updateClock);

if (!still) {
  decodeHeadline();
  countUp();
}
