# Kinetic art bible

Kinetic looks like a toy engineering workshop: chunky bevelled parts on a dark blue bench, lit by a warm key light. Use this page to judge a new part, a new screen or a reference comparison.

## Palette

| Role               | Colour    | Where it shows                          |
| ------------------ | --------- | --------------------------------------- |
| Bench background   | `#132433` | 3D scene and 2D canvas                  |
| Grid lines         | `#365267` | Major grid, every quality tier          |
| Mechanism metal    | `#243b50` | Axles, teeth, slats, fulcrum stands     |
| Selection and goal | `#a9f3ba` | Selection outline, pulses, goal target  |
| Signal on          | `#edffa0` | Signal lamps on powered parts           |
| Part hue           | per kind  | `color` in the part registry tints each |

- **Part hue** each kind keeps one hue from the registry. The material class changes roughness and shine, not the hue.
- **Contrast** labels on parts use light text with a dark outline, so they stay readable on any hue.

## Materials

Both renderers use the same catalogue material classifier. `gpu-model-family.ts` takes the class from the explicit finish table in `gpu-surface-finish.ts` first, then from the part name, then falls back to plastic. The GPU shares one opaque material per class; Canvas uses cached tint palettes, flat matte surfaces and highlights fitted to the actual stretched part.

| Class   | Look               | Example parts                    |
| ------- | ------------------ | -------------------------------- |
| wood    | matte, warm        | timber track, crate, domino      |
| metal   | soft shine, darker | steel rail, gears, magnets       |
| brass   | warm shine         | brass ball, finish bell          |
| rubber  | very matte         | rubber ball, bouncer, grip track |
| glass   | glossy, smooth     | glass marble, ice slide          |
| foam    | flat, soft         | foam block, felt pad, cushion    |
| stone   | rough              | brick                            |
| plastic | satin              | circuits, blowers, toys          |

## Lighting

- **Key** a warm light from the upper left aims at the board centre.
- **Fill** a cool sky light keeps shadows blue instead of black.
- **Rim** a blue light from the lower right outlines edges.
- **Shadows** High draws one soft shadow onto the bench behind the parts. Low and Medium skip it and keep every other cue.
- **No glow** bloom and blur stay out: they hide the edges a player aims at.

## Shape language

- **Bevels** every slab has rounded edges. Low uses a single chamfer, High a smooth round.
- **Fasteners** tracks, walls and circuit boxes carry round bolt heads on the front face. Both renderers use the same anchors and scale them with the part.
- **Function first** each part shows how it works: gear teeth, a grooved pulley rim, a tyre with three spokes, a belt with slats. The reference motor wheel has the same rotation cues in Canvas and WebGL.
- **Footprint** a model stays inside the part's physics rectangle, so what the player sees is what collides.
- **2D/3D parity** the domino groove and end marks, track bolts and circuit terminals use the same registry anchors in both views. The lever's fulcrum stand stays upright while its arm rotates.
- **Fallback** an unknown kind gets a bevelled block, track or wall by its proportions.

## Ten reference parts

The [ten-model visual review](kinetic-reference-model-review.md) lists what was compared and corrected.

Manual comparison uses these parts. Each one MUST read as the object named here at 100% zoom in 3D and 2D.

| Part          | Model family | Must show                                  |
| ------------- | ------------ | ------------------------------------------ |
| Wooden crate  | crate        | two planks and a diagonal brace            |
| Domino        | domino       | the groove across the face                 |
| Timber track  | track        | bolts near both ends                       |
| Motor wheel   | wheel        | round tyre, hub and 3 spokes               |
| Large gear    | gear         | teeth standing past the rim                |
| Large pulley  | pulley       | a V groove around the rim                  |
| Pivot lever   | lever        | an axle and a fixed stand under it         |
| Conveyor belt | conveyor     | rounded ends and slats that move while run |
| AND gate      | circuit      | the AND label and 2 terminal posts         |
| Hamster wheel | hamster      | an upright hamster whose feet run          |

## Type and UI components

- **Typeface** Fredoka for headings and buttons, system UI for labels on parts.
- **Targets** buttons and sliders are at least 44 px.
- **Focus** a visible focus ring stays on every control, also in forced colours.

## Motion

- **Timing** transitions take 120 to 220 ms with an ease-out curve. The victory card takes 220 ms.
- **Feedback** placing or connecting a part sends one ring pulse of 180 ms around the part.
- **Mechanisms** belts, wheels and the hamster move only while the run plays. Pause freezes them.
- **Reduced motion** the pulse and the victory animation are off. Camera coasting stops at once.
- **Idle** the page requests frames only while something moves.
