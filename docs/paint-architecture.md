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

## Module size and organization

- Aim for at most 100 lines per handwritten source module, grouped by one responsibility. Prefer direct imports, pure functions and explicit dependencies.
- New extracted modules in `public/paint/modules/` have an enforced 100-line budget. Keep workers as regular ES modules, not generated JavaScript strings.
- Exclude generated assets, lockfiles and third-party code from this guideline. Split larger existing editor controllers and styles incrementally; do not hide complexity behind arbitrary line breaks or cyclic dependencies.

## Local recovery adapter

Use pinned `idb` 8.0.4 (ISC) for promise-based IndexedDB transactions and cursor enumeration. The database schema remains unchanged; the adapter explicitly awaits transaction completion. Vendor the unmodified npm browser module and license for static/local launch, and verify the copies against the locked dependency in CI.

## Style and model infrastructure

- Edit the ordered CSS source modules in `src/paint/styles/`; run `pnpm paint:css` to regenerate the single locally served stylesheet. CI verifies the generated asset against the sources. This preserves cascade order and avoids many startup requests.
- The model catalog and model/runtime cache are independent ES modules under `public/paint/modules/`. The store accepts its browser platform dependencies, so tests exercise the actual cache implementation without extracting HTML or requiring model downloads.

## Raster and history boundaries

- `layer-compositor` renders the visible layer stack and `stroke-compositor` handles full and dirty-region stroke blending using a reusable scratch mask.
- `drawing-paths`, `clone-stamp` and `modifier-hints` isolate tool geometry and input presentation. `history-budget` counts unique copy-on-write canvases in one reverse traversal and retains the most recent undo state.
- The keyed layer list owns row identity; retain it across selection and metadata changes rather than replacing the list DOM.
