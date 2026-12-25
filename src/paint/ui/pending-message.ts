/** The same sentence as the status of an open project, so one translation covers both. */
export const pendingMessage = (count: number) =>
  `${count} local ${count === 1 ? 'change' : 'changes'} awaiting server confirmation.`;
