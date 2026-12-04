# Games changelog

## Unreleased

- **Kinetic simulation:** adds one-tick Step and 0.25×/0.5×/1×/2× speed with
  fixed physics timing, visible run time and durable recovery in rooms and local
  projects. Paused blueprints require Reset before editing. Pending actions retain
  keyboard focus, and failed saves restore the last committed run.
- **Kinetic sound:** adds a local master/effects/music mixer with mute and
  optional original music. Material impacts and powered-device loops follow
  shared and local/offline simulations. Pause, reset, disconnect and page
  lifecycle release audio resources. Existing sound settings remain compatible.
