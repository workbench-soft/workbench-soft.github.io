export function SignalStatus({ value }: { value: string | null }) {
  return (
    <output id="signal-state" hidden={value === null}>
      {value}
    </output>
  );
}
