// Links and hashes that lead to the order form, and the corner button that hides near it.
const section = document.querySelector<HTMLElement>('#contact')!;
const form = document.querySelector<HTMLFormElement>('#order')!;
const fab = document.querySelector<HTMLElement>('.fab')!;

function goToForm() {
  form.message.scrollIntoView({ block: 'center' });
  form.message.focus({ preventScroll: true });
}

// Any #order link, and the old #feedback one, scrolls to the form.
for (const a of document.querySelectorAll('[data-order], a[href$="#order"]')) {
  a.addEventListener('click', (e) => {
    e.preventDefault();
    goToForm();
  });
}
const fromHash = () => ['#order', '#feedback'].includes(location.hash) && goToForm();
fromHash();
addEventListener('hashchange', fromHash);

// The corner button hides while the form or the footer is on screen, so it covers neither.
const seen = new Set<Element>();
const watch =
  typeof IntersectionObserver === 'undefined'
    ? null
    : new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) seen.add(e.target);
            else seen.delete(e.target);
          }
          fab.classList.toggle('away', seen.size > 0);
        },
        { threshold: 0.1 },
      );
watch?.observe(section);
const foot = [...document.querySelectorAll('footer')].at(-1);
if (foot) watch?.observe(foot);

export {};
