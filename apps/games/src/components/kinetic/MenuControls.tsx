type Props = { home: boolean; busy: boolean; label: string; onBack: () => void };

export function MenuControls({ home, busy, label, onBack }: Props) {
  return (
    <div class="menu-controls">
      <div id="menu-sound" />
      {home ? (
        <h1 id="menu-heading">KINETIC</h1>
      ) : (
        <button id="menu-back" type="button" disabled={busy} onClick={onBack}>
          {'‹ ' + label}
        </button>
      )}
    </div>
  );
}
