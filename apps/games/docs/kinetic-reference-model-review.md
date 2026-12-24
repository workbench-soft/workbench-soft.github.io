# Kinetic reference-model review

The ten reference parts in the [art bible](kinetic-art-bible.md) are captured by the main-only Kinetic render-quality workflow in Canvas and WebGL Low, Medium and High, plus a High orbit view.

## Baseline

- Workflow: [Kinetic render quality, run 49349406119](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49349406119).
- Renderer source: `e053cc4ac7a79ce4617476d89861a98e5ec1cf86`; the GPU/Canvas reference render files were unchanged on current main `0ba96f381b15305f9758b958d473e2f6ab95f3d1`.
- Artifact: `canvas.png`, `webgl-low.png`, `webgl-medium.png`, `webgl-high.png`, `webgl-high-orbit.png`.
- Environment: headless Chromium/SwiftShader at 1120 × 720. It is useful for visual parity and repeatable regression evidence, not physical GPU frame time.

## Findings and corrections

| Reference     | Baseline observation                                                                         | Correction                                                       |
| ------------- | -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Wooden crate  | Plank seams and X brace read in both views.                                                  | Preserve.                                                        |
| Domino        | Canvas groove and two end marks read; the same-colour WebGL ridge disappeared into the face. | Move the groove and end marks to the dark mechanism-detail mesh. |
| Timber track  | Canvas shows two dark bolt heads; WebGL fasteners shared the timber body material.           | Render both registry anchors as separate dark bolt heads.        |
| Motor wheel   | Tyre, hub and three spokes read in both views.                                               | Preserve.                                                        |
| Large gear    | Teeth stand past the rim.                                                                    | Preserve.                                                        |
| Large pulley  | V groove reads in the High orbit view.                                                       | Preserve the lathed V profile and orbit evidence.                |
| Pivot lever   | WebGL mount stays upright; Canvas only showed the axle.                                      | Add the same world-upright stand behind the rotating Canvas arm. |
| Conveyor belt | Rounded ends and slats read.                                                                 | Preserve.                                                        |
| AND gate      | Label and Canvas terminals read; WebGL terminals blended into the body.                      | Raise two posts in the separate mechanism-detail material.       |
| Hamster wheel | Wheel and independently upright hamster read.                                                | Preserve.                                                        |

Compared again on 2026-12-24 before and after the correction, in headless Chromium/SwiftShader: all four gaps are closed in Canvas and WebGL High, and the other six parts look the same. Physical-device appearance and GPU frame times remain separate acceptance.
