# Accessibility checks source proof

The development dependency is the official `accessibility-checks-v0.1.7` release
from [Workspace](https://github.com/workbench-soft/workspace/releases/tag/accessibility-checks-v0.1.7).
The adjacent archive, SHA-256 file and manifest are the unchanged release assets.

- Source commit: `4cb5edded0abf6bf27371e1eaf199620112083ae`.
- Archive: `workbench-soft-accessibility-checks-0.1.7.tgz`.
- Size: 348,174 bytes.
- SHA-256: `028fe8a4c56cbd88bd185d1aadf3b68df3afec5792693a455a10bd50afc731fc`.
- All 65 packed paths, file modes and source Git blob identities were verified
  against the immutable release. The only package metadata normalization is
  pnpm's documented removal of `packageManager`.

The browser adapter explicitly imports the released `axeSource`. It preserves
all A/AA rules, including contrast, and rejects unresolved contrast results.
No installed dependency is rewritten. The package stays in `devDependencies`;
production builds do not import its parser or scanner.
