# Accessibility checks source proof

The development dependency is the official `accessibility-checks-v0.1.6` release
from [Workspace](https://github.com/workbench-soft/workspace/releases/tag/accessibility-checks-v0.1.6).
The adjacent archive, SHA-256 file and manifest are the unchanged release assets.

- Source commit: `4997aafd44c41e5bc80b8bb9ab97cfa11e5433e8`.
- Archive: `workbench-soft-accessibility-checks-0.1.6.tgz`.
- Size: 347,262 bytes.
- SHA-256: `a0f8c4d82ec37bc96be985d9ddddf2b2a0a116f377359c100440ad6a5e4b458d`.
- All 61 packed paths, file modes and source Git blob identities were verified
  against the immutable release. The only package metadata normalization is
  pnpm's documented removal of `packageManager`.

The browser adapter explicitly imports the released `axeSource`. It preserves
all A/AA rules, including contrast, and rejects unresolved contrast results.
No installed dependency is rewritten. The package stays in `devDependencies`;
production builds do not import its parser or scanner.
