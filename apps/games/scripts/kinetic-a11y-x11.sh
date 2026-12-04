#!/bin/sh
set -eu
mkdir -p "$KINETIC_A11Y_DIR"
openbox --sm-disable > "$KINETIC_A11Y_DIR/window-manager.log" 2>&1 &
kinetic_window_manager=$!
trap 'kill "$kinetic_window_manager" 2>/dev/null || true' EXIT
node scripts/kinetic-a11y-smoke.ts
