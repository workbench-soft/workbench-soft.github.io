type Snapshot<L> = {
  activeId: number;
  revision?: symbol;
  layers: readonly L[];
  width: number;
  height: number;
  pixels: Uint8ClampedArray;
  selection: Uint8ClampedArray;
};
type Current<L> = Snapshot<L> & { editable: boolean; selected: boolean };
type Ports = {
  current(): AbortController | null;
  set(controller: AbortController | null): void;
  busy(value: boolean): void;
  error(message: string): void;
};

export function createInpaintRequest(ports: Ports) {
  const controller = new AbortController();
  ports.set(controller);
  const current = () => ports.current() === controller && !controller.signal.aborted;
  return {
    signal: controller.signal,
    current,
    fail(error: unknown) {
      if (current()) ports.error(error instanceof Error ? error.message : 'AI generation failed.');
    },
    finish() {
      if (ports.current() === controller) {
        ports.set(null);
        ports.busy(false);
      }
    },
  };
}

export function assertInpaintTarget<L>(
  before: Snapshot<L>,
  current: Current<L>,
  samePixels: (a: Uint8ClampedArray, b: Uint8ClampedArray) => boolean,
) {
  if (
    !current.editable ||
    current.activeId !== before.activeId ||
    current.revision !== before.revision ||
    current.layers.length !== before.layers.length ||
    current.layers.some((item, i) => item !== before.layers[i]) ||
    current.width !== before.width ||
    current.height !== before.height ||
    !samePixels(current.pixels, before.pixels) ||
    !current.selected ||
    !samePixels(current.selection, before.selection)
  )
    throw new Error('The image or selection changed. Generate again.');
}
