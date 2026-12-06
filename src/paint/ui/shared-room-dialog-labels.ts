export type SharedRoomDialogKind = 'share' | 'join' | 'manage' | 'recovery' | 'versions';
export const sharedRoomDialogTitles = {
  share: 'Share this project',
  join: 'Join a shared project',
  manage: 'Manage sharing',
  recovery: 'Saved shared projects',
  versions: 'Shared project versions',
};
export const sharedRoomDialogDescriptions = {
  share: 'Review the artwork before allowing its upload.',
  join: 'Use a private invitation from the project owner.',
  manage: 'Create invitations and manage access to this project.',
  recovery: 'Reconnect to a saved project or open a cached copy for export.',
  versions: 'Review a previous version or create an explicit checkpoint.',
};
