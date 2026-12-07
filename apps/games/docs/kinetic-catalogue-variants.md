# Kinetic: wood payloads, guides and braking surfaces

W03/M03, issue [#381](https://github.com/workbench-soft/workbench-soft.github.io/issues/381).

Six stable catalogue IDs cover three independent workshop needs:

| Part                 | Physical distinction                                        |
| -------------------- | ----------------------------------------------------------- |
| Wooden ball          | 44 px sphere, density 0.55, friction 0.55, restitution 0.22 |
| Hardwood cube        | 48 px square, density 0.85, friction 0.8, restitution 0.08  |
| Extended steel rail  | 280 × 16 px fixed steel collision box                       |
| Thin steel guide     | 150 × 8 px fixed steel collision box                        |
| Rubber braking track | 150 × 16 px, friction 2, restitution 0.02                   |
| Felt landing pad     | 150 × 16 px, friction 1.15, restitution 0                   |

Use the All parts collection and search for wood, clearance or brake in the free workshop.
The existing shape-based 2D/3D renderers and library controls render each new part.
Density is the solver's 2D density in kg/m²; restitution is the fixture coefficient, not a
promise of zero rebound when colliding with a more elastic body. All sizes are pixels.

Six append-only authored reference missions exercise the actual parts without changing
existing mission IDs, curated chapter assignments or saved progress. Their recipes use
existing exact-role evidence and the standard landing/support contracts.

Validation scope: native fixture properties, mass, geometry, material search, braking,
example coverage and the existing complete reference corpus. Real browser/device,
performance and production evidence must be recorded after checks; W03 remains partial.
