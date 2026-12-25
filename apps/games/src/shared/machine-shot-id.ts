const SUFFIX = '-shot';
/** The run-only ID of a launcher's projectile, derived from its parent. */
export const shotId = (parent: string) => parent + SUFFIX;
export const isShotId = (id: string) => id.endsWith(SUFFIX);
export const shotParent = (id: string) => id.slice(0, -SUFFIX.length);

const TOAST = '-toast';
/** The run-only ID of the slice a toaster keeps inside. */
export const toastId = (parent: string) => parent + TOAST;
export const isToastId = (id: string) => id.endsWith(TOAST);
export const toastParent = (id: string) => id.slice(0, -TOAST.length);
