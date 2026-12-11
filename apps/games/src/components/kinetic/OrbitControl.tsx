import { useLayoutEffect, useRef } from 'preact/hooks';
import { createCompass } from '@workbench-soft/orientation-control';
import type { viewControlsCopy } from '../../kinetic/view-controls-copy.ts';

export type Compass = ReturnType<typeof createCompass>;
type Props = {
  active: boolean;
  copy: ReturnType<typeof viewControlsCopy>;
  onToggle: () => void;
  onPress?: (event: PointerEvent) => void;
  onCompass?: (value: Compass | undefined) => void;
};

export function OrbitControl({ active, copy, onToggle, onPress, onCompass }: Props) {
  const dial = useRef<HTMLSpanElement>(null);
  const globe = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    if (!dial.current || !globe.current) return;
    const widget = createCompass(dial.current.ownerDocument, copy.compass);
    dial.current.replaceChildren(widget.dial);
    globe.current.replaceChildren(widget.globe);
    onCompass?.(widget);
    return () => onCompass?.(undefined);
  }, [copy.compass, onCompass]);

  return (
    <button
      id="orbit"
      lang={copy.lang}
      aria-pressed={active}
      title={copy.orbitTitle}
      onPointerDown={(event) => {
        if (event.button === 0) onPress?.(event);
      }}
      onClick={(event) => {
        if (event.detail === 0) onToggle();
      }}
    >
      {/* The name comes from content: aria-label would not contain the dial's visible N E S W. */}
      <span class="control-name">{copy.orbit}</span>
      <span class="orbit-dial" aria-hidden="true" ref={dial} />
      <span class="orbit-globe" aria-hidden="true" hidden={!active} ref={globe} />
    </button>
  );
}
