// The button that copies the studio address.
const copy = document.querySelector<HTMLButtonElement>('#copy')!;
const copyLabel = copy.querySelector<HTMLElement>('.wbs-button-label')!;
const idle = copyLabel.textContent;
copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(copy.dataset.email!);
    copyLabel.textContent = copy.dataset.copied!;
  } catch {
    copyLabel.textContent = copy.dataset.email!;
  }
  setTimeout(() => (copyLabel.textContent = idle), 2200);
});

export {};
