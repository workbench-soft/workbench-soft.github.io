# Kinetic: reset a mission

- A separate, localized Reset mission action sits at the bottom right of the workbench (above run controls on compact screens). It is available for local missions, not free-build projects.
- Confirm before changing anything. The same mission's authored starting blueprint replaces the working design in one saved revision; the run, selection, and camera return to their starting state. Existing earned campaign progress and project identity are preserved.
- The previous blueprint is saved in revision history and the existing immediate Undo action restores it exactly. The camera is intentionally not part of Undo. A stale revision or failed save cannot replace another tab's newer work.
- Keep simulation-only Reset separate. Shared multiplayer rooms require a separately authorized, server-recorded reset command and are not affected by this local action.
- Regression tests cover the saved reset, undo and sandbox rejection. All nine interface languages are supported.
