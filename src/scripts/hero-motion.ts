// The headline decodes from random signs.
export function decodeHeadline() {
  const signs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>/#%*';
  document.querySelectorAll<HTMLElement>('[data-scramble]').forEach((el, i) => {
    const text = el.textContent ?? '';
    const start = performance.now() + i * 160;
    const step = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - start) / 900));
      const n = Math.floor(p * text.length);
      const rest = Array.from(text.slice(n), (ch) => (ch === ' ' ? ' ' : signs[(Math.random() * signs.length) | 0]));
      el.textContent = text.slice(0, n) + rest.join('');
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

// The counts roll up to the numbers the build wrote, grouped as the page language writes them.
export function countUp() {
  const digits = new Intl.NumberFormat(document.documentElement.lang);
  document.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
    const to = Number(el.dataset.count);
    const start = performance.now() + 500;
    const step = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - start) / 1400));
      el.textContent = digits.format(Math.round(to * (1 - (1 - p) ** 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}
