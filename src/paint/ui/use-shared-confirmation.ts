import { useLayoutEffect, useRef, useState } from 'react';

export function useSharedConfirmation() {
  const [confirming, setConfirming] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const changed = useRef(false);
  function change(value: boolean) {
    changed.current = true;
    setConfirming(value);
  }
  useLayoutEffect(() => {
    if (!changed.current) return;
    changed.current = false;
    (confirming ? cancel : trigger).current?.focus();
  }, [confirming]);
  return { confirming, trigger, cancel, change };
}
