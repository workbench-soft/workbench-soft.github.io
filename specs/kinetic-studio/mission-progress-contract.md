# W02 — Authored mission progress compatibility

A completion is associated with a stable authored mission ID, gameplay revision
and solver version. The versioned identity is metadata, not proof of a victory.
Only an authoritative result may grant online completion credit. The persistence
and eligibility implementations belong to W09/W10.

- Current: the stored mission and solver revisions both match the current
  authored contract.
- Historical: a valid identity for the same mission has an older or different
  revision. Preserve earned completion, but do not count it as verification
  of the current solver or mission.
- Legacy: the saved numeric authored mission ID has no revision metadata.
  Preserve its existing credit without inventing a revision.
- Invalid: malformed, unsupported or mismatched identity. Retain the original
  record for explicit recovery rather than silently granting or deleting credit.

These classifications do not authorize automatic replay with a historical
engine, score comparison across incompatible versions or migration of arbitrary
procedural seeds. They do not change existing room or profile storage formats.
