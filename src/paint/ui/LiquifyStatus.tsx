import type { LiquifyCopy } from './liquify-copy';
import type { LiquifyState } from './LiquifyControls';

type Props = {
  state?: LiquifyState;
  busy: boolean;
  painting: boolean;
  applying: string;
  applyError: string;
  labels: LiquifyCopy;
};

/** The live region stays mounted, so a screen reader hears each change. */
export function LiquifyStatus({ state, busy, painting, applying, applyError, labels }: Props) {
  let message = '';
  if (busy) message = applying;
  else if (painting) message = labels.painting;
  else if (state?.before) message = labels.original;
  return (
    <>
      <p role="status" className="liquify-status">
        {message}
      </p>
      {!busy && state?.error && <p role="alert">{state.inputFailed ? labels.inputError : applyError}</p>}
    </>
  );
}
