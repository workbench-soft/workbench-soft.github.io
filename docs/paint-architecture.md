# Paint architecture and dependency policy

Prefer established, maintained libraries and browser standards to bespoke infrastructure. Introduce a dependency when it materially reduces complexity, improves accessibility or correctness, or has a demonstrated performance benefit. Do not rewrite working raster operations simply to use a framework.

## Current foundations

- Canvas 2D owns pixel editing, alpha compositing and raster layers. Pointer Events, native controls and dialogs provide browser interaction.
- The shared `@workbench-soft/drawing-core` package owns geometry used by Paint and Farnear. Extend it rather than maintaining divergent copies.
- Transformers.js handles local object segmentation; ONNX Runtime Web handles neural upscaling. Keep heavy inference in workers and preserve transferable buffers, caching and cancellation.
- Vitest, TypeScript, Oxlint and Oxfmt are the existing quality toolchain. Prefer direct module imports in tests over extracting code from HTML strings.

## Candidates for targeted adoption

| Area                     | Library                                                                                     | Adoption criterion                                                                                                                                   |
| ------------------------ | ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| IndexedDB recovery       | [idb](https://github.com/jakearchibald/idb)                                                 | Preserve existing database schema, transactional writes, local launcher and offline recovery.                                                        |
| Browser regression tests | [Playwright](https://playwright.dev/) and [axe-core](https://github.com/dequelabs/axe-core) | Exercise real pointer, touch, keyboard and narrow-panel workflows; combine automated accessibility checks with manual testing.                       |
| Worker messaging         | [Comlink](https://github.com/GoogleChromeLabs/comlink)                                      | Adopt only where typed RPC simplifies the protocol without compromising request coalescing, cancellation, progress or buffer transfer.               |
| Object transforms        | [Fabric.js](https://fabricjs.com/) or [Konva](https://konvajs.org/)                         | Prototype for editable objects only if benchmarks demonstrate a benefit; do not replace the raster compositor or introduce a second source of truth. |

## Dependency acceptance

- Check upstream maintenance, license, security, browser support, bundle size and transitive dependencies.
- Pin versions and commit the package-manager lockfile; use locally served assets for core editing and recovery. No new required third-party CDN calls at application startup.
- Test both the published site and the workspace local launcher. Preserve project formats, offline workflows, undo/redo and existing user-visible behavior.
- Measure interaction latency and memory on representative large images before replacing a hot path. Avoid unnecessary framework migrations.
- Keep application-specific state and domain logic separate from library adapters. Add behavioral regression tests and require the existing checks and build to pass.

## Module boundaries and size budget

- Keep individual modules around 100 lines or less. The unit suite checks the new `public/paint/modules/` and `styles/` files against this budget. Prefer coherent responsibilities over arbitrary cuts. The legacy editor entry point is an explicit migration target, not a precedent for new code.
- Pixel bounds, flood selection, text validation, dirty rectangles, and gesture batching are independent, directly importable modules. Neural upscaling separates alpha handling, tile inference, dimension limits and provider fallback. Inpainting separates mask blending, seam correction, texture search, texture repair and smooth diffusion.
- AI workers use native module imports rather than stringifying functions into Blob scripts. Preserve the existing transferable buffer and cancellation contracts. Keep model downloads lazy.
- Stylesheets are ordered by responsibility in the entry point. Do not duplicate theme tokens or change cascade order accidentally. Serve static JS/CSS on the public site and the private launcher; no client secrets in these assets.
- Next migration boundaries are model storage, project recovery, the layer controller, viewport and tool interaction, with dependency injection and real-browser tests at each step. Avoid replacing the monolith with modules that all import mutable global state.
