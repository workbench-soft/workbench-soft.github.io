import { useState, type PointerEvent } from 'react';
import type { CorrectionCopy } from './color-correction-copy';

type Props = { copy: CorrectionCopy; split: number; setSplit: (value: number) => void };
export function CorrectionDivider({ copy, split, setSplit }: Props) {
  const [focused, setFocused] = useState(false);
  function move(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    setSplit(Math.max(0, Math.min(100, Math.round(((event.clientX - rect.left) * 100) / rect.width))));
  }
  const badge = {
    position: 'absolute',
    top: 8,
    minHeight: 32,
    padding: '4px 10px',
    borderRadius: 6,
    background: 'rgba(15,15,15,.86)',
    color: '#fff',
    border: '1px solid #ffffff59',
  } as const;
  return (
    <>
      <input
        type="range"
        min={0}
        max={100}
        value={split}
        aria-label={copy.split}
        onChange={(event) => setSplit(event.currentTarget.valueAsNumber)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          margin: 0,
          opacity: 0,
          pointerEvents: 'none',
        }}
      />
      <div
        aria-hidden="true"
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return;
          event.preventDefault();
          (event.currentTarget.previousElementSibling as HTMLInputElement).focus({ preventScroll: true });
          event.currentTarget.setPointerCapture(event.pointerId);
          move(event);
        }}
        onPointerMove={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) move(event);
        }}
        onDoubleClick={() => setSplit(50)}
        style={{
          position: 'absolute',
          inset: 0,
          cursor: 'ew-resize',
          touchAction: 'none',
        }}
      />
      <div
        aria-hidden="true"
        style={{
          pointerEvents: 'none',
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: split + '%',
          width: 2,
          background: 'white',
          transform: 'translateX(-50%)',
          boxShadow: '0 0 4px #000',
        }}
      >
        <span
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%,-50%)',
            display: 'grid',
            placeItems: 'center',
            width: 34,
            height: 34,
            background: '#191919e6',
            color: 'white',
            fontSize: 19,
            lineHeight: 1,
            borderRadius: '50%',
            border: '2px solid white',
            boxShadow: '0 1px 5px #0009',
            outline: focused ? '3px solid #ffcf71' : undefined,
          }}
        >
          ↔
        </span>
      </div>
      <button type="button" aria-pressed={split === 100} style={{ ...badge, left: 6 }} onClick={() => setSplit(100)}>
        {copy.before}
      </button>
      <button type="button" aria-pressed={split === 0} style={{ ...badge, right: 6 }} onClick={() => setSplit(0)}>
        {copy.after}
      </button>
    </>
  );
}
