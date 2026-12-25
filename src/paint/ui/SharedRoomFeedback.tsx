import { createContext, useContext, type ReactNode } from 'react';
import { sharedRoomErrorMessage } from '../collaboration/shared-room-errors';
import type { SharedRoomError } from '../collaboration/shared-room-types';
import { translate } from './translate';

const ReportedError = createContext<string | null>(null);
function ErrorMessage({ message }: { message: string }) {
  return (
    <p role="alert" className="paint-form-error">
      {translate(message).text}
    </p>
  );
}
export function SharedRoomFeedback({ error, children }: { error?: SharedRoomError | null; children: ReactNode }) {
  const message = error ? sharedRoomErrorMessage(error) : null;
  return (
    <ReportedError.Provider value={message}>
      {message && <ErrorMessage message={message} />}
      {children}
    </ReportedError.Provider>
  );
}
export function SharedRoomActionError({ error }: { error: string }) {
  const reported = useContext(ReportedError);
  return error && error !== reported ? <ErrorMessage message={error} /> : null;
}
