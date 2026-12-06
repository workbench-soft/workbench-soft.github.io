export type KeyboardInput = Pick<
  KeyboardEvent,
  'key' | 'code' | 'ctrlKey' | 'metaKey' | 'shiftKey' | 'altKey' | 'isComposing' | 'defaultPrevented' | 'preventDefault'
>;

export type KeyboardTarget = {
  input: boolean;
  editingText: boolean;
  control: boolean;
  spaceControl: boolean;
  canvas: boolean;
  palette: boolean;
};

export type KeyboardState = {
  exporting: boolean;
  gesture: boolean;
  touches: boolean;
  smartPending: boolean;
  space: boolean;
  modifiersHeld: boolean;
  floatingInpaint: boolean;
};

type Command =
  | 'undo'
  | 'redo'
  | 'export'
  | 'selectAll'
  | 'clearMask'
  | 'fit'
  | 'actual'
  | 'zoomOut'
  | 'zoomIn'
  | 'cancelSmart'
  | 'cancelNavigation'
  | 'cancelInpaint'
  | 'clearSampling'
  | 'deleteSelection';

export type KeyboardPorts<E extends KeyboardInput> = {
  blocked(event: E): boolean;
  target(event: E): KeyboardTarget;
  state(): KeyboardState;
  flushGesture(): void;
  syncModifiers(event: E): void;
  refreshDragModifiers(event: E): void;
  smart(event: E): boolean;
  transform(event: E): boolean;
  commands: Record<Command, () => void>;
  setSpace(held: boolean): void;
  scroll(x: number, y: number): void;
  stopMotion(): boolean;
  shortcuts: Readonly<Record<string, string | undefined>>;
  choose(tool: string): void;
};
