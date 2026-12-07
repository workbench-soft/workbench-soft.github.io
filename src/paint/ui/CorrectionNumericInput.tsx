import { useEffect, useRef } from 'react';

export function CorrectionNumericInput({
  label,
  value,
  min,
  max,
  readOnly,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  readOnly?: boolean;
  onChange: (value: number) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (input.current && (document.activeElement !== input.current || readOnly)) input.current.value = String(value);
  }, [value, readOnly]);
  return (
    <input
      ref={input}
      aria-label={label}
      type="number"
      min={min}
      max={max}
      step="any"
      defaultValue={value}
      readOnly={readOnly}
      onChange={(event) => {
        const next = event.currentTarget.valueAsNumber;
        if (Number.isFinite(next) && next >= min && next <= max) onChange(next);
      }}
      onBlur={(event) => {
        event.currentTarget.value = String(value);
      }}
      style={{ width: '100%', minWidth: 0 }}
    />
  );
}
