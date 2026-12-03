# W02 — Mission reference verification

The authored mission contract keeps the published numeric mission ID and
derives a canonical SHA-256 revision of its physical rules. Presentation
text does not change the revision. The reference revision also includes
the solution parts and ordered connection recipe. Solver identity is
reported separately using the current replay-engine version.

The reference corpus executes all published authored missions using
the authoritative edit validation, run validation and fixed-step run
lifecycle. Each reference must win within 900 ticks and reproduce the
same result on a fresh run. Failure diagnostics include mission and
reference revisions, solver version, completed goals, recent physical
events and final poses.

The existing empty-scene and missing-link negative tests remain in
place. These checks cover authored references, not all procedural seeds
or all possible alternative player designs. They do not migrate saved
progress or provide a historical solver for prior revisions.
