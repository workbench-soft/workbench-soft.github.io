import type { SharedEditorPort } from '../collaboration/editor-port';
import { attachPreparedSharedEditor } from './shared-editor-attachment.js';
import type { SharedEditorBindingPorts, SharedEditorBindingState } from './shared-editor-binding-types';

export function createV3EditorAttachment<Local, Prepared>(
  ports: SharedEditorBindingPorts<Local, Prepared>,
  state: SharedEditorBindingState<Local>,
): NonNullable<SharedEditorPort['attachV3']> {
  return async (projection, commands, assertCurrent) => {
    if (!ports.prepareV3 || state.current || ports.busy() || ports.canAttach?.() === false)
      throw new Error('The editor cannot attach the shared correction document.');
    assertCurrent();
    const prepared = await ports.prepareV3(projection, undefined, assertCurrent);
    assertCurrent();
    const lease = attachPreparedSharedEditor(ports, state, prepared, commands);
    const current = state.current;
    let previous = projection;
    const guard = (assert: () => void) => {
      assert();
      if (!current || state.current !== current) throw new Error('Shared editor attachment has ended.');
      if (ports.busy()) throw new Error('Finish the current gesture before projecting shared changes.');
    };
    return {
      async replace(next, assert) {
        lease.cancelGesture();
        const check = () => guard(assert);
        check();
        const document = await ports.prepareV3!(next, previous, check);
        check();
        lease.replacePrepared(document);
        previous = next;
      },
      refresh: lease.refresh,
      detach: lease.detach,
    };
  };
}
