const visible = new WeakSet<object>();
export const replayIsOpen = (state: object) => visible.has(state);
export const setReplayOpen = (state: object, open: boolean) => (open ? visible.add(state) : visible.delete(state));
