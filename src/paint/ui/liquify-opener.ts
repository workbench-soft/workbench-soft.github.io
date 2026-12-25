type Open = (trigger: HTMLElement) => void;

let current: Open | undefined;

/** The sidebar entry owns Liquify. The palette opens it through here and gets the focus back. */
export function offerLiquify(open: Open) {
  current = open;
  return () => {
    if (current === open) current = undefined;
  };
}

export const openLiquify: Open = (trigger) => current?.(trigger);
