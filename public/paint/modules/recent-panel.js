// Native controls retain keyboard navigation and browser accessibility semantics.
export function createRecentPanel({ details, trigger, select, open, remove, load, onError }) {
  let request = 0;
  async function refresh() {
    const token = ++request;
    const entries = await load();
    if (token !== request) return 0;
    const selectedId = select.value;
    const options = entries.map(
      ({ id, name, updated }) =>
        new Option((name || 'Recovered artwork') + ' · ' + new Date(updated).toLocaleString(), id),
    );
    if (!options.length) options.push(new Option('No other recent projects', ''));
    select.replaceChildren(...options);
    if (entries.some(({ id }) => id === selectedId)) select.value = selectedId;
    select.disabled = open.disabled = remove.disabled = !entries.length;
    return entries.length;
  }
  trigger.onclick = () => {
    details.open = true;
    trigger.setAttribute('aria-expanded', 'true');
    details.scrollIntoView({ block: 'nearest' });
    (select.disabled ? details.querySelector('summary') : select).focus();
  };
  details.addEventListener('toggle', () => {
    trigger.setAttribute('aria-expanded', String(details.open));
    if (details.open) refresh().catch(onError);
  });
  return { refresh };
}
