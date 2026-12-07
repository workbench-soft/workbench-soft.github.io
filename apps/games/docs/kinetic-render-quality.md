# Kinetic 3D graphics quality

The existing **More view controls** menu (⋯) includes a **3D graphics quality** section. It works with mouse, touch, keyboard and screen readers. Choose a mode while editing or running; you do not need to restart. The selection is local to this browser, not synchronized with other players or saved in the workshop blueprint.

- **Auto (recommended):** selects a safe tier from the device's reported CPU and memory capacity; defaults to Medium when the browser does not report both. Low is used for resource-constrained devices.
- **Low:** less GPU work and battery demand; up to 750,000 render pixels, 1× DPR and simplified body curves. The grid remains visible with 128 divisions.
- **Medium:** balanced quality; up to 1.6 million pixels, 1.25× DPR and 256 grid divisions.
- **High:** the original 1.5× DPR / 4 million-pixel budget, original body geometry and 512 grid divisions.

Mode changes have a short, readable status message. When browser storage is denied, the selected mode still works for the session and the message says it was not saved. Unknown or corrupt settings resolve safely to Auto.

Quality changes affect only WebGL presentation. They do not change physics, hit-testing, game speed, multiplayer state, blueprint files, objective indicators, links, important mechanical details or the upright hamster. The accessible 2D view remains available. If WebGL fails, Kinetic falls back to the compatible 2D orbit view; selecting High cannot override a hardware/browser failure.

Low and Medium spend fewer vertices on basic spheres and round bodies and reduce grid density, but retain detailed mechanisms where needed for comprehension. Instanced meshes are allocated for types actually in use; switching quality disposes and detaches previous GPU nodes. The renderer uses no additional application packages or downloaded textures.

**Performance interpretation:** pixel/vertex budgets are deterministic upper bounds, not a claim of measured device FPS. Device GPU/CPU profiles, overheating, browser drivers and physical hardware remain relevant. For a slower phone, start with Low; High may consume more battery.
