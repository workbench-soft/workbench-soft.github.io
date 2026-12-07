// Use native disclosure state for explicit navigation, without remounting control islands.
export function openContainingDetails(target: HTMLElement) {
  for (let node: HTMLElement | null = target; node && node.id !== 'inspector-panel'; node = node.parentElement) {
    if (node.tagName === 'DETAILS') (node as HTMLDetailsElement).open = true;
  }
}
