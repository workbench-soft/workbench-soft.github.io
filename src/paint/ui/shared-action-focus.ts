export function focusAfterSharedRemoval(button: HTMLElement | null) {
  const dialog = button?.closest<HTMLElement>('[role="dialog"]');
  const row = button?.closest('li');
  const selector = 'button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled)';
  const next = row?.nextElementSibling?.querySelector<HTMLElement>(selector);
  const previous = row?.previousElementSibling?.querySelector<HTMLElement>(selector);
  const section = button?.closest('section');
  return () => {
    if (!button || !dialog) return;
    requestAnimationFrame(() => {
      if (!dialog.isConnected || button.isConnected) return;
      const active = dialog.ownerDocument.activeElement;
      if (active && active !== dialog && active !== dialog.ownerDocument.body && active.isConnected) return;
      const fallback = section?.isConnected
        ? (section.querySelector<HTMLElement>('[data-shared-list-focus]') ??
          section.querySelector<HTMLElement>(selector))
        : null;
      const target = [next, previous, fallback, dialog.querySelector<HTMLElement>(selector)].find(
        (element) => element?.isConnected && !element.matches(':disabled'),
      );
      target?.focus();
    });
  };
}
