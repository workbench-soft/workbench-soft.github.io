export type EditSettlement = (edit: object, accepted: boolean) => void;

export function reportSettlement(listener: EditSettlement | undefined, edit: object, accepted: boolean) {
  try {
    listener?.(edit, accepted);
  } catch {
    // Presentation must never turn an already committed edit into a storage failure.
  }
}

export function rejectStage(notice: (message: string) => void, listener: EditSettlement | undefined, edit: object) {
  reportSettlement(listener, edit, false);
  notice('Another tab has a pending edit. Please retry after synchronization.');
}
