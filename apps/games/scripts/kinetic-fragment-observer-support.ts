// Shared by the older pointer/camera observers so bulk edits cannot evade their no-mutation guards.
export const observedEditTypes = new Set([
  'put',
  'edit',
  'delete',
  'disconnect',
  'unlink',
  'link',
  'translate-parts',
  'delete-parts',
  'insert-fragment',
]);
