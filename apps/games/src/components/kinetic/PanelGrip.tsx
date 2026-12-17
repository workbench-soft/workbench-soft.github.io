export function PanelGrip({ onSwipe }: { onSwipe: (event: PointerEvent) => void }) {
  // A native hit target keeps touch adjustment from retargeting the gesture to the nearby canvas.
  return <button type="button" class="panel-grip" aria-hidden="true" tabIndex={-1} onPointerDown={onSwipe} />;
}
