const SUFFIX = '-shot';
/** The run-only ID of a launcher's projectile, derived from its parent. */
export const shotId = (parent: string) => parent + SUFFIX;
export const isShotId = (id: string) => id.endsWith(SUFFIX);
export const shotParent = (id: string) => id.slice(0, -SUFFIX.length);
