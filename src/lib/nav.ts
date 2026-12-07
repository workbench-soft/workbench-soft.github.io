const menus = [...document.querySelectorAll<HTMLDetailsElement>('.nav .menu')];
document.addEventListener('click', (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  for (const menu of menus) {
    if (!menu.contains(target) || target.closest('a')) menu.open = false;
  }
});
for (const menu of menus) {
  menu.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !menu.open) return;
    menu.open = false;
    menu.querySelector('summary')?.focus();
  });
}

const links = [...document.querySelectorAll<HTMLAnchorElement>('.nav .links a[href^="#"]')];
const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      for (const link of links) link.classList.toggle('on', link.hash === `#${entry.target.id}`);
    }
  },
  { rootMargin: '-45% 0px -50% 0px' },
);
for (const link of links) {
  const target = document.querySelector(link.hash);
  if (target) observer.observe(target);
}
