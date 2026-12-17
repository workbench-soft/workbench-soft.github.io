import { quickConnectionCopy } from '../../kinetic/quick-connection-copy.ts';
import type { QuickConnectionModel } from '../../kinetic/quick-connection-model.ts';

type Props = { model: QuickConnectionModel; onAction: (keyboard: boolean) => void };

export function QuickConnection({ model, onAction }: Props) {
  const copy = quickConnectionCopy();
  return (
    <button
      id="quick-connect"
      type="button"
      lang={copy.lang}
      data-connecting={model.active}
      aria-label={model.active ? copy.cancelLabel : copy.connectLabel}
      aria-disabled={!!model.reason || undefined}
      title={model.reason || (model.active ? copy.cancelLabel : copy.connectLabel)}
      onClick={(event) => onAction(event.detail === 0)}
    >
      {model.active ? copy.cancel : copy.connectLabel}
    </button>
  );
}
