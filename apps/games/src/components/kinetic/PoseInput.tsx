import type { InputHTMLAttributes } from 'preact';
import { useLayoutEffect, useRef } from 'preact/hooks';

/** A number field that takes a new value from outside without being rebuilt, so it keeps the focus after each step. */
export function PoseInput({ value, ...rest }: InputHTMLAttributes & { value: string }) {
  const input = useRef<HTMLInputElement>(null);
  useLayoutEffect(() => {
    input.current!.value = value;
    input.current!.removeAttribute('aria-invalid');
  }, [value]);
  return <input ref={input} type="text" inputMode="decimal" {...rest} />;
}
